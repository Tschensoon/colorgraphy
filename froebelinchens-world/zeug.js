// Ausrüstung der Helden: ein Netz je Figur (Waffe, Hut, Gewand, Schuhe), an die Knochen der Figur gehängt, im selben Licht wie das Fell.
// Der Stoff (zeugStoff) trägt auch die Rennschnecken in reittier.js.
import { T, U, GLSL, farbe } from "./kern.js";
import { netz, TEILE, ell, kap, weichMin, weichMax, LICHT, LICHTWERTE } from "./figur-giraffe.js";
import { fell } from "./fell.js";
const { sin, cos, abs, min, max, sqrt, hypot, PI } = Math;

// ---------- Stoff: 0 Lack, 1 Holz, 2 Stoff, 3 Metall, 4 Licht, 5 Stroh, 6 Borsten, 7 Haut und Blüte, 8 Regenbogen ----------
const FARBE = LICHT + /* glsl */`
uniform highp sampler3D uFell;uniform float uBlitz;varying vec3 vR,vN,vV,vA,vB;varying vec4 vS;
vec3 bunt(float h){return clamp(.62+.42*cos(6.2832*(h+vec3(0.,.33,.67))),0.,1.);}
vec3 zeugFarbe(){
 float st=vS.x+.5,ao=vS.y,g=vS.z,w=fwidth(vS.w)*.7+1e-5;vec3 N=normalize(vN),V=normalize(vV),R=vR;if(!gl_FrontFacing)N=-N;
 vec3 a=mix(vA,vB,smoothstep(-w,w,vS.w));float fein=texture(uFell,R*vec3(3.1,2.2,3.1)).g*.6+texture(uFell,R.zxy*6.3).g*.4,fl=.3,glanz=0.,glut=0.;
 if(st<1.){a*=.96+.08*fein;glanz=.9;fl=.2;}
 else if(st<2.){a*=.8+.36*texture(uFell,R*vec3(5.,.6,5.)).g;glanz=.25;}
 else if(st<3.){float q=max(fwidth(R.x),fwidth(R.y))*70.;a*=.9+.16*fein+.09*sin((R.x+R.z)*210.)*sin(R.y*210.)*(1.-clamp(q,0.,1.));N=normalize(N+(fein-.5)*.12);fl=.8;}
 else if(st<4.){vec3 r=reflect(-V,N);float h=smoothstep(-.35,.75,r.y+.12*(fein-.5));a=a*mix(.5,1.3,h)+vec3(1.,.95,.85)*.35*smoothstep(.72,.95,r.y);glanz=1.5;fl=.1;}
 else if(st<5.){glut=1.;}
 else if(st<6.){float k=sin(R.y*150.+sin(atan(R.x,R.z)*22.)*1.3);float q=fwidth(R.y)*150.;a*=.88+.16*k*(1.-clamp(q*.4,0.,1.))+.1*fein;fl=.55;}
 else if(st<7.){a*=.72+.5*texture(uFell,R*vec3(9.,.9,9.)).g;fl=.9;}
 else if(st<8.){a*=.93+.12*fein;glanz=.35;fl=.6;}
 else{a=bunt(vS.w)*(.95+.1*fein);glanz=.9;fl=.3;}
 vec3 c=licht(a,N,V,ao,fl);
 vec3 h=normalize(V+normalize(vec3(-.4,.9,.35)));if(glanz>0.)c+=glanz*.3*pow(max(dot(N,h),0.),42.);
 // Schimmer nach Güte: 2 leuchtet am Rand, 3 schillert in allen Farben und funkelt
 float r=1.-max(dot(N,V),0.);
 if(g>1.5){vec3 s=g>2.5?bunt(r*.9+R.y*.7+R.x*.4-fZeit*.22):a*1.3+.12;c=mix(c,s,(g>2.5?.16+.62*r*r:.5*r*r)*(.8+.2*sin(fZeit*2.4+R.y*4.)));
  float z=texture(uFell,R*2.3).g,p=fract(z*7.+fZeit*.45);c+=vec3(1.,.96,.82)*smoothstep(g>2.5?.86:.93,1.,z)*pow(max(0.,1.-abs(p-.5)*4.),2.)*1.6;}
 if(glut>.5)c=a*(1.02+.12*sin(fZeit*3.+R.y*7.))+vec3(1.,.95,.8)*.38*pow(1.-r,3.);
 return c+uBlitz;}`;
/** eigen: { uBlitz } der Figur; vor: { name, kopf, teil } zusätzlicher Vertexteil (reittier.js), uni: dazu gehörige Uniforms */
export function zeugStoff(eigen = { uBlitz: { value: 0 } }, vor = null, uni = {}) {
  const m = new T.MeshBasicMaterial({ side: T.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, LICHTWERTE, { uFell: fell(), uBlitz: eigen.uBlitz }, uni);
    sh.vertexShader = "attribute vec3 aFa,aFb;attribute vec4 aZeug;varying vec3 vR,vN,vV,vA,vB;varying vec4 vS;uniform float fZeit;\n" + (vor ? vor.kopf : "") + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n" + (vor ? vor.teil : "")).replace("#include <fog_vertex>", `#include <fog_vertex>
      vR=position;vS=aZeug;vA=aFa;vB=aFb;
      #ifdef USE_SKINNING
      vN=inverseTransformDirection(transformedNormal,viewMatrix);
      #else
      vN=normalize(mat3(modelMatrix)*normal);
      #endif
      vV=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", GLSL + FARBE + "\nvoid main() {\nvec3 fC=zeugFarbe()*.95;{vec3 h=max(fC-.72,0.);fC=min(fC,vec3(.72))+.25*(1.-exp(-h/.25));}")
      .replace("#include <opaque_fragment>", "outgoingLight=pow(max(fC,0.),vec3(2.2))*1.25;\n#include <opaque_fragment>")
      .replace("#include <colorspace_fragment>", "#include <colorspace_fragment>\ngl_FragColor.rgb=nebel(fC,cameraPosition-vV);");
  };
  m.customProgramCacheKey = () => "zeug" + (vor ? vor.name : ""); return m;
}

// ---------- Baukasten ----------
// Reihenfolge der Knochenmatrizen. Waffen werden im Raum der Hand gebaut, alles andere im Raum der Figur in Ruhe.
export const KNOCHEN = ["koerper", "hals", "waffeR", "waffeL", "beinR", "beinL", "knieR", "knieL"];
const KN = Object.fromEntries(KNOCHEN.map((k, i) => [k, i])), v = new T.Vector3(), nm = new T.Matrix3();
export class Zeug {
  constructor() { this.P = []; this.N = []; this.A = []; this.B = []; this.S = []; this.I = []; this.K = []; this.W = []; this.m = new T.Matrix4(); this.k = 0; this.g = 0; }
  /** Lage und Knochen für alles Folgende */
  an(k, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { this.k = KN[k] ?? 0; this.m.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(s, s, s)); return this; }
  punkt(x, y, z, a, b, c, f, f2, art, ao, d, w) {
    this.P.push(x, y, z); this.N.push(a, b, c); this.A.push(f.r * 255, f.g * 255, f.b * 255); this.B.push(f2.r * 255, f2.g * 255, f2.b * 255); this.S.push(art, ao, this.g, d);
    for (let i = 0; i < 4; i++) { this.K.push(w ? w[i]?.[0] ?? 0 : i ? 0 : this.k); this.W.push(w ? w[i]?.[1] ?? 0 : i ? 0 : 1); }
  }
  /** Grundform; d(x, y, z, u, v) > 0 bekommt die zweite Farbe (Koordinaten der Form vor dem Verschieben) */
  teil(g, f, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = 1, sy = 1, sz = 1, art = 0, f2 = f, d = null, ao = 1 } = {}) {
    const M = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx * s, sy * s, sz * s)).premultiply(this.m), p = g.attributes.position, q = g.attributes.normal, uv = g.attributes.uv, a = this.P.length / 3, A = farbe(f), B = farbe(f2); nm.getNormalMatrix(M);
    for (let i = 0; i < p.count; i++) { const D = d ? d(p.getX(i), p.getY(i), p.getZ(i), uv?.getX(i) ?? 0, uv?.getY(i) ?? 0) : -1; v.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); const nx = v.x, ny = v.y, nz = v.z; v.fromBufferAttribute(p, i).applyMatrix4(M); this.punkt(v.x, v.y, v.z, nx, ny, nz, A, B, art, ao, D); }
    if (g.index) for (const i of g.index.array) this.I.push(a + i); else for (let i = 0; i < p.count; i++) this.I.push(a + i); g.dispose(); return this;
  }
  dreh(q, f, o = {}) { return this.teil(new T.LatheGeometry(q.map((e) => new T.Vector2(...e)), o.n || 20), f, o); }
  kugel(r, f, o = {}) { return this.teil(new T.SphereGeometry(r, o.n || 14, Math.round((o.n || 14) * .7)), f, o); }
  /** Schlauch entlang der Punkte, r Zahl oder Funktion (0..1) */
  rohr(q, r, f, o = {}) {
    const n = o.l || q.length * 4, m = o.n || 8, g = new T.TubeGeometry(new T.CatmullRomCurve3(q.map((e) => new T.Vector3(...e))), n, 1, m), p = g.attributes.position, k = g.attributes.normal;
    for (let i = 0; i <= n; i++) { const R = (typeof r === "function" ? r(i / n) : r) - 1; for (let j = 0; j <= m; j++) { const c = i * (m + 1) + j; p.setXYZ(c, p.getX(c) + k.getX(c) * R, p.getY(c) + k.getY(c) * R, p.getZ(c) + k.getZ(c) * R); } }
    return this.teil(g, f, o);
  }
  ring(R, r, f, o = {}) { return this.teil(new T.TorusGeometry(R, r, 8, o.n || 24), f, o); }
  stern(R, dick, f, o = {}) { const n = o.zacken || 5, s = new T.Shape(); for (let i = 0; i < n * 2; i++) { const w = i / n * PI, r = i % 2 ? R * (o.innen || .5) : R; s[i ? "lineTo" : "moveTo"](sin(w) * r, cos(w) * r); } s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: dick, bevelEnabled: true, bevelThickness: dick * .6, bevelSize: R * .12, bevelSegments: 1, curveSegments: 1 }); g.translate(0, 0, -dick / 2); return this.teil(g, f, o); }
  /** Weiche Form im Maßraum der Figur (Blick +z, wie figur-giraffe.js); gewicht(x, y, z) → [[Knochen, Anteil]] */
  form(f, lo, hi, h, M, a, { b = a, d = null, art = 2, ao = null, gewicht = null, weg = null } = {}) {
    const { P, N, I } = netz(f, lo, hi, h), n = P.length / 3, neu = new Int32Array(n).fill(-1), tot = new Uint8Array(n), A = farbe(a), B = farbe(b);
    if (weg) for (let i = 0; i < n; i++) tot[i] = weg(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) ? 1 : 0;
    for (let i = 0; i < I.length; i += 3) { if (tot[I[i]] && tot[I[i + 1]] && tot[I[i + 2]]) continue;
      for (let j = 0; j < 3; j++) { const k = I[i + j]; if (neu[k] < 0) { neu[k] = this.P.length / 3; const x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2]; this.punkt(-x * M, y * M, -z * M, -N[k * 3], N[k * 3 + 1], -N[k * 3 + 2], A, B, art, ao ? ao(x, y, z) : .92, d ? d(x, y, z) : -1, gewicht ? gewicht(x, y, z) : null); } this.I.push(neu[k]); } }
    return this;
  }
  /** Baut fn in einem gedrehten Teilraum (y zeigt danach dorthin, wohin die Drehung sie bringt) */
  unter(x, y, z, rx, ry, rz, fn) { const m = this.m.clone(); this.m.multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, "YXZ")), new T.Vector3(1, 1, 1))); fn(this); this.m.copy(m); return this; }
  /** Laubblatt: wächst aus dem Ursprung nach oben, Fläche in xy, krumm biegt die Spitze nach +z; Zierfarbe auf der Mittelrippe */
  blatt(L, b, f, o = {}) {
    const g = new T.PlaneGeometry(1, 1, 2, o.nv || 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, t = p.getY(i) + .5; p.setXYZ(i, u * b * sin(PI * min(1, .06 + .94 * t) ** (o.bauch || .8)), L * t, (o.krumm || 0) * L * t * t + .22 * b * u * u); }
    g.computeVertexNormals(); return this.teil(g, f, { art: 7, f2: o.rippe || f, d: o.rippe ? (x, y) => .09 * b * (1 - y / L * .8) - abs(x) : null, ...o });
  }
  geo() {
    const g = new T.BufferGeometry(), F = (n, a, z) => g.setAttribute(n, new T.Float32BufferAttribute(a, z)); F("position", this.P, 3); F("normal", this.N, 3); F("aZeug", this.S, 4); F("skinWeight", this.W, 4);
    g.setAttribute("skinIndex", new T.Uint16BufferAttribute(this.K, 4)); g.setAttribute("aFa", new T.Uint8BufferAttribute(this.A, 3, true)); g.setAttribute("aFb", new T.Uint8BufferAttribute(this.B, 3, true)); g.setIndex(this.I); g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 2.5); return g;
  }
}

// ---------- Maße der Helden ----------
// M Maßstab, kopf: Sitz des Huts (y, z, Neigung, Größe), aus: wie weit der Stoff vom Rumpf absteht, db dt Rumpfbreite und -tiefe, oben: Halsausschnitt
export const MASSE = {
  giraffe: { M: .82, kopf: [1.835, .035, .2, 1.05], aus: .036, db: 1, dt: 1, oben: 1.27 },
  leo: { M: .82 * .95, kopf: [1.535, .03, .16, 1.14], aus: 0, db: 1.06, dt: 1, oben: 1.24, schale: true },
  hase: { M: .82 * 1.02, kopf: [1.675, .02, .14, 1.02], aus: .05, db: .88, dt: .9, oben: 1.2 },
};
const SCHALE = ell(0, .98, -.27, .48, .5, .33), ARM = kap(.18, 1.17, 0, .6, 1.15, 0, .17, .16);
/** Rumpf im Maßraum der Figur, wahlweise mit Leos Panzer */
export function rumpf(id, mitSchale) {
  const { db, dt } = MASSE[id], q = min(db, dt), [a, b, c] = [TEILE[0][1], TEILE[1][1], TEILE[2][1]], R = (x, y, z) => { x /= db; z /= dt; return weichMin(weichMin(a(x, y, z), b(x, y, z), .1), c(x, y, z), .14) * q; };
  return mitSchale && MASSE[id].schale ? (x, y, z) => min(R(x, y, z), SCHALE(x, y, z) - .03) : R;
}

// ---------- Waffen ----------
const GOLD = "#ffcf4a", HOLZ = "#a8683a", DUNKEL = "#5a3423", STAHL = "#dfe8f0";
function stiel(q, lang, f, f2) {                                               // Schaft mit Ringelband, Griff bei y = 0
  q.rohr([[0, -.6, 0], [.012, -.2, 0], [-.008, .2, 0], [0, lang, 0]], (t) => .03 + .006 * sin(t * PI * 3), HOLZ, { art: 1, l: 10 });
  q.rohr([[0, -.13, 0], [0, .13, 0]], .04, f2, { art: 2, l: 20, f2: f, d: (x, y, z, u) => abs((u * 4) % 1 - .5) - .25 }); q.kugel(.05, GOLD, { y: -.61, art: 3, n: 10 });
}
/** Einmachetikett mit Rand und zwei Zeilen Schrift, von beiden Seiten lesbar */
const etikett = (q, x, y, z, rz, f, f2, s = 1) => q.unter(x, y, z, 0, 0, rz, (q) => { q.teil(new T.BoxGeometry(.2 * s, .15 * s, .012), "#fff6df", { art: 2 }); q.teil(new T.BoxGeometry(.225 * s, .175 * s, .008), f, { art: 2 }); for (const k of [-1, 1]) for (const [y, b] of [[.028, .13], [-.022, .09]]) q.teil(new T.BoxGeometry(b * s, .018 * s, .004), f2 === "#fff6df" ? f : "#c8404e", { y: y * s, z: k * .008, art: 2 }); });
const zwinge = (q, y, r, h = .13) => q.dreh([[r * .62, 0], [r * .82, h * .12], [r * .74, h * .3], [r * .95, h * .6], [r * 1.08, h * .84], [r * .98, h]], GOLD, { y, art: 3, n: 16 });
const funke = (q, y, r, f) => { q.stern(r, .02, f, { y, art: 4 }); q.stern(r * .8, .02, "#fff3b8", { y, ry: PI / 2, art: 4, zacken: 4, innen: .32 }); };
const borsten = (q, y, r, h, f, f2) => q.dreh([[r * .8, 0], [r * 1.06, h * .22], [r * 1.12, h * .42], [r * .92, h * .64], [r * .55, h * .84], [r * .2, h * .97], [0, h]], f, { y, art: 6, f2, n: 18, d: (x, Y, z) => Y - h * .52 + .03 * sin(Math.atan2(x, z) * 5) });
const STAB = {
  pinsel(q, f, f2) { stiel(q, .56, f, f2); zwinge(q, .52, .085); borsten(q, .64, .1, .36, f, f2); funke(q, 1.0, .085, f2); },
  "pinsel-breit"(q, f, f2) { stiel(q, .54, f, f2); q.dreh([[.05, 0], [.1, .05], [.17, .11], [.2, .17], [.19, .2]], GOLD, { y: .5, sz: .42, art: 3, n: 20 }); q.dreh([[.18, 0], [.22, .1], [.27, .22], [.29, .32], [.25, .36], [.1, .385], [0, .39]], f, { y: .69, sz: .4, art: 6, f2, n: 20, d: (x, y) => y - .2 + .035 * sin(x * 45) }); for (const k of [-1, 0, 1]) q.stern(.05, .015, "#fff3b8", { x: k * .17, y: 1.13 - abs(k) * .03, art: 4, zacken: 4, innen: .35 }); },
  "pinsel-rund"(q, f, f2) { stiel(q, .54, f, f2); zwinge(q, .5, .075); q.kugel(.17, f, { y: .77, art: 6, f2, n: 18, d: (x, y, z) => y - .02 + .03 * sin(Math.atan2(x, z) * 6) }); q.ring(.215, .016, GOLD, { y: .77, art: 3, rx: .35 }); funke(q, 1.02, .075, f2); },
  "pinsel-stern"(q, f, f2) { stiel(q, .54, f, f2); zwinge(q, .5, .08); q.ring(.17, .022, GOLD, { y: .8, art: 3 }); q.stern(.13, .03, f2, { y: .8, art: 4 }); borsten(q, .96, .06, .2, f, f2); },
  // Überberg
  "pinsel-laub"(q, f, f2) { stiel(q, .54, f, f2); zwinge(q, .5, .085); for (const [w, L, F, z] of [[-1.05, .3, f2, .03], [1.05, .3, f2, .03], [-.55, .38, "#ffd84a", .015], [.55, .38, "#ffd84a", .015], [0, .46, f, 0], [-.28, .36, f2, -.035], [.3, .33, f, -.04]]) q.blatt(L, .105, F, { y: .6, z, rz: w, krumm: -.12, rippe: "#8a3a1a" }); funke(q, 1.09, .06, "#fff3b8"); },
  "pinsel-bluete"(q, f, f2) { stiel(q, .54, f, f2); q.dreh([[.03, 0], [.075, .05], [.1, .12], [.06, .13]], f2, { y: .48, art: 7, n: 12 }); for (let i = 0; i < 5; i++) q.unter(0, .59, 0, 0, i * 1.2566, 0, (q) => q.blatt(.29, .12, f, { rx: .95, krumm: .25, rippe: "#fff0fa" })); for (let i = 0; i < 5; i++) q.unter(0, .61, 0, 0, i * 1.2566 + .63, 0, (q) => q.blatt(.22, .075, "#ffd8f0", { rx: .5, krumm: .2, rippe: f })); borsten(q, .62, .055, .27, "#ffe27a", f); q.kugel(.03, "#fff3b8", { y: .91, art: 4, n: 8 }); for (const s of [-1, 1]) q.unter(0, .3, 0, 0, s * 1.2, 0, (q) => q.blatt(.17, .05, f2, { z: .03, rx: .8, krumm: .3 })); },
  "pinsel-etikett"(q, f, f2) { stiel(q, .54, f, f2); q.dreh([[.1, 0], [.17, .01], [.185, .04], [.185, .1], [.16, .12], [.1, .12]], f2, { y: .54, sz: .55, art: 3, n: 24, f2: GOLD, d: (x, y, z) => sin(Math.atan2(x, z) * 12) }); q.dreh([[.15, 0], [.2, .1], [.24, .2], [.25, .28], [.21, .33], [.08, .35], [0, .355]], f, { y: .65, sz: .45, art: 6, f2: "#fff3d6", n: 20, d: (x, y) => y - .2 + .03 * sin(x * 50) }); etikett(q, .17, .38, .02, .12, f, f2); q.rohr([[.03, .47, 0], [.1, .5, .02], [.17, .46, .02]], .009, "#fff3d6", { art: 2, l: 6, n: 5 }); q.kugel(.07, "#ff8fa0", { y: .78, z: -.13, sx: 1.1, sy: .9, sz: .3, art: 4, n: 10 }); for (const k of [-1, 1]) q.stern(.045, .015, "#fff3b8", { x: k * .17, y: 1.03, art: 4, zacken: 4, innen: .35 }); },
};
function kelle(q, f, f2) {
  q.rohr([[0, -.12, 0], [0, .12, 0], [0, .34, .01], [0, .48, -.02]], (t) => .032 - .012 * t, HOLZ, { art: 1, l: 8 }); q.rohr([[0, -.1, 0], [0, .08, 0]], .041, f2, { art: 2, l: 3 });
  q.dreh([[0, -.1], [.07, -.085], [.115, -.03], [.13, .03], [.118, .032], [.1, -.02], [.055, -.065], [0, -.078]], STAHL, { y: .56, z: -.07, rx: -PI / 2 + .25, art: 3, n: 18 });
}
function scheibe(q, f, f2, r, prof, d) { q.dreh(prof, f, { rx: -PI / 2, art: 0, f2, d, n: 28 }); q.ring(r, .026, f2, { z: .005, art: 0, n: 30 }); q.rohr([[-.1, 0, .03], [-.08, 0, .1], [.08, 0, .1], [.1, 0, .03]], .02, HOLZ, { art: 1, l: 8 }); }
const vorn = (q, z, fn) => q.unter(0, 0, z, -PI / 2, 0, 0, fn);
// Die Scheibe steht aufrecht vor der Hand, der Knauf zeigt nach -z
const DECKEL = {
  deckel(q, f, f2) { scheibe(q, f, f2, .35, [[.35, 0], [.33, .035], [.29, .055], [.26, .065], [.25, .085], [.12, .125], [0, .135]], (x, y, z) => .025 - abs(hypot(x, z) - .29)); q.dreh([[0, 0], [.03, .01], [.03, .05], [.065, .075], [.06, .11], [0, .125]], GOLD, { z: -.13, rx: -PI / 2, art: 3, n: 14 }); },
  "deckel-buckel"(q, f, f2) { scheibe(q, f, f2, .35, [[.35, 0], [.33, .035], [.24, .06], [.19, .07], [.17, .12], [.11, .17], [0, .19]], (x, y, z) => .19 - hypot(x, z)); for (let i = 0; i < 8; i++) { const w = i / 8 * PI * 2; q.kugel(.032, GOLD, { x: cos(w) * .27, y: sin(w) * .27, z: -.055, art: 3, n: 8 }); } q.stern(.07, .02, "#fff0b0", { z: -.2, art: 3 }); },
  "deckel-zacken"(q, f, f2) { scheibe(q, f, f2, .32, [[.32, 0], [.31, .035], [.22, .075], [.1, .12], [0, .13]], (x, y, z) => .12 - hypot(x, z) + .05 * cos(Math.atan2(x, z) * 6)); for (let i = 0; i < 10; i++) { const w = i / 10 * PI * 2; q.dreh([[.055, 0], [.035, .06], [0, .13]], f2, { x: sin(w) * .33, y: cos(w) * .33, rz: -w, art: 0, n: 8 }); } q.kugel(.05, GOLD, { z: -.15, art: 3, n: 10 }); },
  "deckel-herz"(q, f, f2) { scheibe(q, f, f2, .35, [[.35, 0], [.33, .035], [.26, .065], [.2, .08], [.13, .095], [.06, .105], [0, .11]], (x, y, z) => { const a = abs(x) / .2, b = -z / .2 + .15, e = b - sqrt(a) * .7; return 1 - a * a - e * e; }); },
  // Überberg. vorn() dreht den Bauraum so, dass y aus dem Schild heraus zeigt
  "deckel-laub"(q, f, f2) { scheibe(q, f, f2, .35, [[.35, 0], [.33, .035], [.24, .06], [.12, .075], [0, .08]], (x, y, z) => .025 - abs(hypot(x, z) - .3)); for (let i = 0; i < 8; i++) q.unter(0, 0, -.085, 0, 0, i / 8 * PI * 2, (q) => q.blatt(i % 2 ? .25 : .29, .07, i % 2 ? "#ffd84a" : f2, { y: .04, z: i % 2 ? .015 : -.012, krumm: -.06, rippe: i % 2 ? f2 : "#ffd84a" })); q.kugel(.06, "#a8602c", { z: -.12, sz: 1.1, art: 1, n: 12 }).dreh([[.07, 0], [.06, .035], [0, .05]], "#7a3f1e", { z: -.1, rx: -PI / 2, art: 5, n: 12 }); },
  "deckel-seerose"(q, f, f2) {
    vorn(q, 0, (q) => { q.teil(new T.LatheGeometry([[0, 0], [.12, .012], [.25, .02], [.34, .035], [.375, .085]].map((e) => new T.Vector2(...e)), 30, .22, PI * 2 - .44), f, { art: 7, f2: "#a8f0a0", d: (x, y, z) => .035 - abs(((Math.atan2(x, z) / 6.2832 * 11 + 20) % 1) - .5) * (.4 + hypot(x, z)) * .9 });
      q.teil(new T.LatheGeometry([[.375, .085], [.36, .075], [.33, .02], [.25, -.004], [0, -.02]].map((e) => new T.Vector2(...e)), 30, .22, PI * 2 - .44), "#ff9ac0", { art: 7 });
      for (let i = 0; i < 8; i++) q.unter(0, .03, 0, 0, i / 8 * PI * 2, 0, (q) => q.blatt(.21, .065, f2, { z: .03, rx: .95, krumm: -.12, rippe: "#ffe0f0" })); for (let i = 0; i < 6; i++) q.unter(0, .04, 0, 0, i / 6 * PI * 2 + .3, 0, (q) => q.blatt(.17, .05, "#ffd0e6", { z: .02, rx: .45, krumm: -.1 })); q.kugel(.045, "#ffe27a", { y: .09, art: 4, n: 10 }); q.kugel(.03, "#d8fff4", { x: .22, y: .045, z: .13, sy: .6, art: 0, n: 8 }).kugel(.02, "#d8fff4", { x: -.2, y: .04, z: .17, sy: .6, art: 0, n: 8 }); });
    q.rohr([[-.1, 0, .03], [-.08, 0, .1], [.08, 0, .1], [.1, 0, .03]], .02, HOLZ, { art: 1, l: 8 }); },
  "deckel-schraub"(q, f, f2) {
    vorn(q, 0, (q) => { q.dreh([[.33, -.03], [.355, -.02], [.36, .0], [.36, .05], [.345, .075], [.3, .085], [.285, .075]], f2, { art: 3, n: 40, f2: "#e8a030", d: (x, y, z) => sin(Math.atan2(x, z) * 20) - .1 }); q.teil(new T.CircleGeometry(.29, 40).rotateX(-PI / 2), f, { y: .07, art: 2 });
      for (let i = -2; i <= 2; i++) { const L = 2 * sqrt(.27 * .27 - (i * .1) ** 2); q.teil(new T.PlaneGeometry(.045, L).rotateX(-PI / 2), "#fff3d6", { x: i * .1, y: .0735, art: 2 }); q.teil(new T.PlaneGeometry(L, .045).rotateX(-PI / 2), "#fff3d6", { z: i * .1, y: .0765, art: 2 }); }
      q.dreh([[.15, 0], [.15, .02], [.13, .035], [0, .04]], "#fff6df", { y: .075, art: 0, n: 24, f2: f, d: (x, y, z) => .012 - abs(hypot(x, z) - .125) }); });
    q.kugel(.055, f, { x: -.032, y: .03, z: -.12, sz: .4, art: 0, n: 10 }).kugel(.055, f, { x: .032, y: .03, z: -.12, sz: .4, art: 0, n: 10 }).dreh([[.078, 0], [.05, -.05], [0, -.1]], f, { y: .012, z: -.12, sz: .3, art: 0, n: 10 }); q.rohr([[-.1, 0, .03], [-.08, 0, .1], [.08, 0, .1], [.1, 0, .03]], .02, HOLZ, { art: 1, l: 8 }); },
};
const kraut = (q, y, f, n = 5, l = .2, r = .026) => { for (let i = 0; i < n; i++) { const w = i / n * PI * 2, s = i ? .1 : .02; q.rohr([[0, y, 0], [sin(w) * s * .5, y - l * .55, cos(w) * s * .5], [sin(w) * s * 1.3, y - l, cos(w) * s * 1.3]], (t) => r * (.55 + .7 * sin(min(1, t * 1.05) * PI * .8)), f, { art: 7, l: 5, n: 6 }); } };
const ringel = (x, y) => .009 - abs(((y * 7 + 5) % 1) - .5) * .06;
const ruebe = (r, l) => Array.from({ length: 17 }, (_, i) => { const t = i / 16; return [i === 0 || i === 16 ? 0 : r * min(1, .45 + t * 7) * (1 - t) ** .6 + .006, -.16 + l * t]; });
const MOEHRE = {
  moehre(q, f, f2) { q.dreh(ruebe(.095, .7), f, { art: 7, f2: DUNKEL, d: ringel, n: 14 }); kraut(q, -.13, f2, 6, .2); },
  "moehre-krumm"(q, f, f2) { q.rohr([[0, -.16, 0], [0, -.04, 0], [.03, .16, 0], [.11, .32, 0], [.22, .42, 0]], (t) => .092 * (1 - t) ** .55 * min(1, t * 8 + .35) + .012, f, { art: 7, l: 16, n: 12 }); q.rohr([[.03, .14, .03], [0, .26, .06], [-.07, .34, .07]], (t) => .045 * (1 - t) + .008, f, { art: 7, l: 6 }); kraut(q, -.13, f2, 7, .22); },
  "moehre-lang"(q, f, f2) { q.dreh(ruebe(.08, .88), f, { art: 7, f2, d: (x, y, z) => .03 - abs(((y * 3 + Math.atan2(x, z) / 6.283 + 5) % 1) - .5) * .14, n: 14 }); kraut(q, -.14, f2, 7, .26); },
  "moehre-stange"(q, f, f2) { q.rohr([[0, -.18, 0], [0, .3, 0], [.03, .42, 0], [.13, .47, 0], [.2, .38, 0]], .05, f, { art: 0, f2, l: 24, n: 12, d: (x, y, z, u, w) => abs((u * 6 + w) % 1 - .5) - .25 }); kraut(q, -.15, "#3fae5a", 4, .12); },
  // Überberg
  "moehre-laub"(q, f, f2) { q.rohr([[0, -.16, 0], [0, -.04, 0], [.02, .16, 0], [.07, .34, 0], [.15, .48, 0]], (t) => .1 * (1 - t) ** .55 * min(1, t * 8 + .35) + .012, f, { art: 7, l: 16, n: 12, f2: DUNKEL, d: (x, y, z, u) => .05 - abs((u * 6 + .3) % 1 - .5) }); for (let i = 0; i < 6; i++) q.unter(0, -.13, 0, 0, i * 1.047, 0, (q) => q.blatt(i % 2 ? .24 : .29, .07, [f2, "#e04828", "#ffc83a"][i % 3], { rx: PI - .6, krumm: .2, rippe: "#8a3a1a" })); q.ring(.075, .018, GOLD, { y: -.1, rx: PI / 2, art: 3, n: 14 }); },
  "moehre-tropen"(q, f, f2) { q.dreh(ruebe(.112, .62), f, { art: 0, f2: "#ffe27a", n: 18, d: (x, y, z) => { const a = Math.atan2(x, z) / 6.2832 * 8, b = y * 13; return .13 - min(abs(((a + b) % 1 + 1) % 1 - .5), abs(((a - b) % 1 + 1) % 1 - .5)); } }); for (let i = 0; i < 11; i++) q.unter(0, -.13, 0, 0, i * 2.4, 0, (q) => q.blatt(.3 - .012 * i, .036, i % 3 ? f2 : "#8ae05a", { rx: PI - 1 + .085 * i, krumm: .3, nv: 4 })); q.ring(.08, .02, f2, { y: -.1, rx: PI / 2, art: 7, n: 14 }); },
  "moehre-glas"(q, f, f2) { q.dreh(ruebe(.092, .84), f, { art: 0, f2: DUNKEL, d: ringel, n: 16 }); q.dreh([[.05, .0], [.15, .0], [.165, .012], [.165, .05], [.15, .062], [.06, .07]], f2, { y: .07, art: 3, n: 28, f2: "#e8a030", d: (x, y, z) => sin(Math.atan2(x, z) * 14) - .1 }); q.dreh([[.14, 0], [.175, -.03], [.2, -.065], [.17, -.07], [.13, -.02]], "#e8485a", { y: .075, art: 2, n: 24, f2: "#fff3d6", d: (x, y, z) => sin(Math.atan2(x, z) * 9) }); for (const [w, y] of [[.6, .24], [2.7, .33], [4.6, .43]]) q.kugel(.02, "#d8ffe8", { x: sin(w) * .075, y, z: cos(w) * .075, art: 4, n: 7 }); kraut(q, -.13, "#6fc83a", 7, .22, .018); },
};

// ---------- Hüte: Meter, Kopfhalbmesser .21, y = 0 am Kopf, vorn ist -z ----------
const band = (q, r, y, f, h = .05) => q.dreh([[r, 0], [r + .012, h * .15], [r + .012, h * .85], [r, h]], f, { y, art: 2, n: 24 });
const krempe = (q, r0, r1, f, o = {}) => { const h = o.hoch ?? .02; return q.dreh([[r0, .03], [(r0 + r1) / 2, .012], [r1 - .03, h], [r1, h], [r1 + .012, h - .012], [r1, h - .024], [(r0 + r1) / 2, -.014], [r0, -.02]], f, { art: 2, n: 32, ...o }); };
const HUT = {
  zipfel(q, f, f2) { krempe(q, .19, .38, f, { f2, d: (x, y, z) => hypot(x, z) - .352 }); q.rohr([[0, 0, 0], [0, .1, 0], [.01, .24, .02], [.05, .38, .06], [.14, .47, .1], [.22, .45, .12]], (t) => .225 * (1 - t) ** .8 + .018, f, { art: 2, l: 18, n: 18 }); band(q, .212, .03, f2, .07); q.kugel(.055, f2, { x: .24, y: .43, z: .12, art: 6, n: 10 }); q.stern(.06, .02, GOLD, { z: -.235, y: .07, art: 3 }); },
  strohhut(q, f, f2) { q.dreh([[.44, .035], [.36, 0], [.21, .02], [.205, .13], [.17, .19], [.08, .215], [0, .22]], f, { art: 5, n: 32 }); q.ring(.44, .017, f, { y: .035, rx: PI / 2, art: 5, n: 32 }); band(q, .209, .025, f2, .07); for (const s of [-1, 1]) q.kugel(.055, f2, { x: .19 + s * .03, y: .06 + s * .035, z: .1, sz: .5, sx: .8, art: 2, n: 8 }); for (let i = 0; i < 5; i++) { const w = i / 5 * PI * 2; q.kugel(.032, "#fff4e0", { x: -.2 + cos(w) * .035, y: .07 + sin(w) * .035, z: -.09, sx: .6, art: 7, n: 8 }); } q.kugel(.024, "#ff7a3a", { x: -.225, y: .07, z: -.1, art: 7, n: 8 }); },
  topf(q, f, f2) { q.dreh([[.235, -.02], [.24, .04], [.24, .1], [.225, .17], [.17, .215], [0, .23]], f, { art: 0, n: 28 }); for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) { const w = (i + j * .5) / 12 * PI * 2, r = [.243, .238, .2][j]; q.kugel(.015, f2, { x: sin(w) * r, y: [.045, .115, .185][j], z: cos(w) * r, art: 3, n: 5 }); } q.ring(.238, .02, f2, { y: -.015, rx: PI / 2, art: 3 }); for (const s of [-1, 1]) q.rohr([[s * .235, .09, -.06], [s * .32, .1, -.05], [s * .32, .1, .05], [s * .235, .09, .06]], .017, f2, { art: 3, l: 8 }); q.kugel(.04, f2, { y: .25, art: 3, n: 10 }); },
  kranz(q, f, f2) { q.ring(.235, .038, f2, { y: .03, rx: PI / 2, art: 7, n: 28 }); for (let i = 0; i < 14; i++) { const w = i / 14 * PI * 2; if (i % 2) for (const s of [-1, 1]) q.kugel(.06, f2, { x: sin(w + s * .1) * .26, y: .035 + s * .03, z: cos(w + s * .1) * .26, ry: w, rx: s * .6, sz: .28, sx: .55, art: 7, n: 6 }); else { const F = i % 4 ? f : "#fff2c8"; for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; q.kugel(.036, F, { x: sin(w) * .275 + cos(w) * cos(a) * .042, y: .055 + sin(a) * .042, z: cos(w) * .275 - sin(w) * cos(a) * .042, ry: w, sz: .55, art: 7, n: 6 }); } q.kugel(.026, i % 4 ? "#ffd23f" : f, { x: sin(w) * .298, y: .055, z: cos(w) * .298, art: 7, n: 6 }); } } },
  krempe(q, f, f2) { q.dreh([[.2, 0], [.225, .07], [.24, .13], [.2, .19], [.1, .215], [0, .22]], f, { art: 2, n: 26 }); krempe(q, .19, .36, f, { hoch: -.045, f2, d: (x, y, z) => hypot(x, z) - .332 }); band(q, .206, .012, f2, .055); q.stern(.055, .018, f2, { z: -.245, y: .09, art: 3 }); q.kugel(.03, f2, { y: .225, art: 3, n: 8 }); },
  kapuze(q, f, f2) { q.rohr([[0, -.12, .06], [0, .03, .06], [0, .16, .08], [0, .27, .17], [.02, .28, .3], [.03, .2, .38]], (t) => .275 * sqrt(max(0, 1 - t ** 1.7)) + .02, f, { art: 2, l: 18, n: 20 }); q.ring(.262, .042, f2, { y: -.02, z: -.02, rx: PI / 2 + .3, art: 6, n: 26 }); q.kugel(.06, f2, { x: .03, y: .17, z: .4, art: 6, n: 10 }); for (const [x, y] of [[.12, .12], [-.13, .1], [.02, .2]]) q.stern(.03, .01, f2, { x, y, z: .29, art: 4 }); },
  krone(q, f, f2) { q.dreh([[.215, -.01], [.225, .02], [.215, .05], [.228, .1], [.212, .1], [.2, .05], [.205, -.01]], f, { art: 3, n: 28 }); for (let i = 0; i < 8; i++) { const w = i / 8 * PI * 2; q.dreh([[.05, 0], [.034, .06], [.012, .13], [0, .14]], f, { x: sin(w) * .22, y: .085, z: cos(w) * .22, ry: w, sz: .45, art: 3, n: 8 }); q.kugel(.026, i % 2 ? f2 : "#ff5f9e", { x: sin(w) * .222, y: .235, z: cos(w) * .222, art: 4, n: 8 }); q.kugel(.026, i % 2 ? "#48d8ff" : f2, { x: sin(w) * .232, y: .04, z: cos(w) * .232, art: 0, n: 8 }); } },
  // Überberg
  etikett(q, f, f2) { HUT.krempe(q, f, f2); for (const [w, s] of [[2.45, 1.15], [-.5, 1]]) q.unter(0, .125, 0, 0, w, 0, (q) => { etikett(q, 0, 0, .262, .16, f2, f2, s); q.rohr([[.06, .08, .25], [.09, .13, .24], [.03, .12, .22]], .008, "#fff3d6", { art: 2, l: 6, n: 5 }); }); },
  heuhut(q, f, f2) { HUT.strohhut(q, f, f2); for (let i = 0; i < 22; i++) { const w = i * 2.4, oben = i < 8, r = oben ? .1 : .4; q.unter(sin(w) * r, oben ? .2 : .03, cos(w) * r, 0, w, 0, (q) => q.blatt(.15 + .03 * (i % 3), .014, i % 2 ? "#ffe68a" : f, { rx: oben ? .5 : 1.25 + .2 * (i % 3), krumm: .25, art: 5, nv: 2 })); }
    q.kugel(.075, "#5b3322", { x: -.05, y: .11, z: -.17, sz: .6, art: 5, n: 12 }); for (const s of [-1, 1]) q.kugel(.02, "#fff6c8", { x: -.05 + s * .028, y: .12, z: -.215, sz: .5, art: 4, n: 8 }).kugel(.01, "#2a2030", { x: -.05 + s * .028, y: .12, z: -.226, sz: .5, art: 0, n: 6 }); },
  glasschirm(q, f, f2) { q.dreh([[.31, -.03], [.325, .02], [.31, .1], [.26, .19], [.17, .25], [0, .275]], f, { art: 0, n: 32, f2: "#d8faff", d: (x, y, z) => .1 - abs(((Math.atan2(x, z) / 6.2832 * 8 + 10) % 1) - .5) - y * .25 }); for (let i = 0; i < 12; i++) { const w = (i + .5) / 12 * PI * 2; q.kugel(.05, f2, { x: sin(w) * .305, y: -.03, z: cos(w) * .305, sy: .7, art: 0, n: 8 }); }
    for (let i = 0; i < 9; i++) { const w = (i - 4) * .52, a = sin(w), b = cos(w), L = .3 + .07 * (i % 3); if (b < -.55) continue; q.rohr([[a * .3, -.05, b * .3], [a * .33 + .02 * b, -.05 - L * .5, b * .33 - .02 * a], [a * .3, -.05 - L, b * .3]], (t) => .018 * (1 - t * .6), i % 2 ? f2 : "#c8f6ff", { art: 4, l: 8, n: 5 }); } for (const [x, y, z, r] of [[-.12, .2, -.13, .035], [.1, .16, .19, .045], [-.14, .15, .17, .03]]) q.kugel(r, "#ffffff", { x, y, z, art: 4, n: 7 }); },
  lampion(q, f, f2) { q.dreh([[.18, -.03], [.27, .03], [.31, .12], [.29, .21], [.2, .29], [.11, .31]], f, { art: 4, n: 36, f2: "#ffd070", d: (x, y, z) => abs(((Math.atan2(x, z) / 6.2832 * 12 + 20) % 1) - .5) - .36 }); q.ring(.195, .034, f2, { y: -.025, rx: PI / 2, art: 2, n: 28 }).dreh([[.12, 0], [.13, .03], [.09, .055], [0, .06]], f2, { y: .3, art: 2, n: 18 }); q.ring(.04, .012, GOLD, { y: .385, art: 3, n: 12 }); for (let i = 0; i < 6; i++) { const w = PI * .5 + (i - 2.5) * .45; q.rohr([[cos(w) * .2, -.04, sin(w) * .2], [cos(w) * .22, -.12, sin(w) * .22], [cos(w) * .21, -.2, sin(w) * .21]], .013, i % 2 ? f2 : "#ffd84a", { art: 2, l: 4, n: 5 }); } },
  blattkrone(q, f, f2) { q.dreh([[.215, -.01], [.23, .02], [.225, .06], [.21, .065], [.2, .03], [.205, -.01]], f, { art: 3, n: 28 }); for (let i = 0; i < 9; i++) { const w = i / 9 * PI * 2 + PI; q.unter(0, .03, 0, 0, w, 0, (q) => q.blatt(i % 2 ? .22 : .3, i % 2 ? .065 : .08, i % 2 ? f2 : f, { z: .215, rx: .22, krumm: .12, art: i % 2 ? 7 : 0, rippe: i % 2 ? f : "#fff0a0" })); } for (let i = 0; i < 9; i++) { const w = (i + .5) / 9 * PI * 2; q.kugel(.022, i % 2 ? "#fff3b8" : "#ff6a3a", { x: sin(w) * .235, y: .025, z: cos(w) * .235, art: 4, n: 7 }); } },
  helm(q, f, f2) { q.dreh([[.26, -.06], [.275, 0], [.265, .09], [.22, .17], [.12, .225], [0, .24]], f, { art: 0, n: 28 }); for (const [w, y, r] of [[.6, .08, .05], [2, .1, .06], [3.1, .06, .05], [4.2, .11, .055], [5.4, .07, .05], [1.3, .19, .035], [3.7, .19, .04]]) { const R = y > .15 ? .2 : .262; q.kugel(r, f2, { x: sin(w) * R, y, z: cos(w) * R, ry: w, rx: y > .15 ? -.9 : -.25, sz: .3, art: 0, n: 10 }); } q.ring(.27, .03, f2, { y: -.05, rx: PI / 2, art: 0, n: 28 }); q.stern(.06, .02, GOLD, { z: -.29, y: .02, art: 3 }); },
};

// ---------- Gewänder: weiche Hüllen um den Rumpf ----------
function gewand(q, id, form, f, f2) {
  const m = MASSE[id], M = m.M, R = rumpf(id), aus = m.aus, deckel = form === "deckelpanzer", schurz = form === "schuerze", laub = form === "blattkleid"; if (deckel) form = "panzer"; else if (schurz || laub) form = "kittel";
  const lang = schurz ? .4 : laub ? .56 : { mantel: .3, kittel: .44, panzer: .6 }[form] || .58, weit = laub ? .12 : { mantel: .3, kittel: .22 }[form] || .04, dick = form === "panzer" ? .062 : .04;
  if (form === "schaerpe") {
    const H = rumpf(id, true), lage = (x, y) => x * .55 + (y - .9) * .83;
    q.form((x, y, z) => weichMax(H(x, y, z) - aus - .035, abs(lage(x, y)) - .075, .03), [-.62, .4, -.72], [.62, 1.35, .55], .036, M, f, { b: f2, d: (x, y) => abs(lage(x, y)) - .052, weg: (x, y, z) => H(x, y, z) < aus }); return;
  }
  // unten weiter werdend; unter der Hüfte zählt die Breite in Hüfthöhe
  const rock = (x, y, z) => R(x, max(y, .66), z) - weit * max(0, .72 - y), kittel = form === "kittel";
  const huelle = (x, y, z) => {
    let d = weichMax(rock(x, y, z) - aus - dick, max(lang - y, y - m.oben), .04);
    d = weichMax(d, -(ARM(abs(x), y, z) - .015), .03);                              // Armlöcher
    if (schurz) { if (z < 0) d = weichMax(d, .17 + max(0, .62 - y) * .3 - abs(x), .03); else d = weichMax(d, y - 1.13 + max(0, abs(x) - .17) * 1.6, .03); }
    else if (form !== "panzer" && z > 0) d = weichMax(d, (kittel ? -.2 : .07) + max(0, y - .8) * (kittel ? .75 : .42) - abs(x), .03);   // vorn offen
    if (m.schale) d = weichMax(d, -SCHALE(x, y, z), .02);
    return d;
  };
  const rand = (x, y, z) => {                                                    // > 0: Zierfarbe
    let e = min(y - lang - .055, m.oben - .05 - y);
    if (schurz) e = min(y - lang - .06, abs(y - .74) - .035);
    else if (form === "panzer") e = min(e, abs((((y - .6) / .17) % 1 + 1) % 1 - .5) * .17 - .012);
    else { if (form === "mantel") e = min(e, abs(y - .74) - .04); if (z > 0) e = min(e, abs(x) - (kittel ? -.15 : .115) - max(0, y - .8) * (kittel ? .75 : .42)); }
    return -e;
  };
  const gewicht = (x, y) => { const w = max(0, min(.7, (.62 - y) * 2.1)), r = max(0, min(1, .5 + x * 2.2)); return w > .01 ? [[KN.koerper, 1 - w], [KN.beinR, w * r], [KN.beinL, w * (1 - r)]] : [[KN.koerper, 1]]; };
  q.form(huelle, [-.78, lang - .08, -.72], [.78, m.oben + .06, .72], form === "mantel" ? .044 : .04, M, f, { b: f2, d: rand, art: form === "panzer" ? 0 : 2, gewicht, weg: (x, y, z) => R(x, max(y, .66), z) < aus - .02, ao: (x, y) => .72 + .25 * min(1, max(0, (y - lang) * 2.5)) });
  // Knöpfe vorn, Riegel hinten
  const flaeche = (x, y, s) => { let z = .75 * s; for (let i = 0; i < 24; i++) z -= s * max(.002, (rock(x, y, z) - aus - dick) * .8); return z; }; q.an("koerper");
  if (deckel || schurz || laub) { besatz(q, id, { deckel, schurz, laub }, (x, y, z) => rock(x, y, z) - aus - dick, f, f2); return; }
  if (form === "panzer") for (const y of [.72, .98]) for (const x of [-.16, .16]) q.kugel(.022, GOLD, { x: -x * M, y: y * M, z: -flaeche(x, y, 1) * M, art: 3, n: 8 });
  else for (const y of [.94, .8, .66]) for (const s of kittel ? [0] : [-1, 1]) q.kugel(.025, GOLD, { x: s * .15 * M, y: y * M, z: -flaeche(s * .15, y, 1) * M, sz: .5, art: 3, n: 8 });
  if (!m.schale) { const y = .76; if (form !== "panzer") q.rohr([-.2, -.1, 0, .1, .2].map((x) => [x * M, y * M, -flaeche(x, y, -1) * M + .008]), .026, f2, { art: 2, l: 8, n: 6 }); for (const x of [-.2, .2]) q.kugel(.03, GOLD, { x: x * M, y: y * M, z: -flaeche(x, y, -1) * M + .012, sz: .6, art: 3, n: 8 }); }
}

/** Was auf dem Stoff sitzt: Blätter, Schraubdeckel oder Punkte, Tasche und Schleife. h: Abstand zur Außenseite des Kleids */
function besatz(q, id, was, h, f, f2) {
  const m = MASSE[id], M = m.M, frei = (x, y, z) => !m.schale || SCHALE(x, y, z) > .03;
  // Punkt auf dem Stoff in Richtung w (0 vorn, PI hinten), y Höhe im Maßraum
  const ort = (w, y) => { let r = .85; for (let i = 0; i < 40; i++) { const d = h(sin(w) * r, y, cos(w) * r); if (d < .003) break; r -= d * .75; } return r; };
  const setz = (w, y, fn, mehr = 0) => { const r = ort(w, y) + mehr, x = sin(w) * r, z = cos(w) * r; if (frei(x, y, z)) q.unter(-x * M, y * M, -z * M, 0, w + PI, 0, fn); };
  if (was.laub) for (const [y, n, L] of [[.67, 12, .27], [.82, 11, .25], [.97, 10, .23]]) for (let i = 0; i < n; i++) { const w = (i + (y > .8 && y < .9 ? .5 : 0)) / n * PI * 2; if (y > .9 && abs(abs(w - PI) - PI * .5) < .45) continue; setz(w, y, (q) => q.blatt(L, .1, [f, f2, f, "#ffd24a"][(i + Math.round(y * 20)) % 4], { rx: PI - .16, krumm: .12, rippe: "#fff0b0" }), .008); }
  if (was.deckel) for (const w of [-.36, .36, PI - .36, PI + .36]) for (const y of [.72, .95]) setz(w, y, (q) => q.unter(0, 0, 0, PI / 2, 0, 0, (q) => { q.dreh([[.1, 0], [.108, .015], [.1, .034], [.085, .036], [.075, .026], [.03, .03], [0, .034]], f, { art: 0, n: 18, f2: "#fff0b0", d: (x, y, z) => .008 - abs(hypot(x, z) - .055) }); }), -.004);
  if (was.schurz) {
    for (const [w, y] of [[-.75, .5], [-.3, .47], [.3, .47], [.75, .5], [-1.2, .6], [1.2, .6], [-1.6, .5], [1.6, .5], [-.95, .85], [.95, .85], [-.2, 1.03], [.2, 1.03], [-2, .62], [2, .62], [-2.3, .5], [2.3, .5]]) setz(w, y, (q) => q.kugel(.034, "#ffffff", { sz: .25, art: 2, n: 8 }));
    setz(0, .62, (q) => { q.teil(new T.BoxGeometry(.24, .15, .03), f2, { z: .01, art: 2 }); q.kugel(.055, "#d89040", { x: .04, y: .085, z: .012, sz: .3, art: 5, n: 10 }); q.teil(new T.BoxGeometry(.25, .025, .036), f, { y: .06, z: .012, art: 2 }); }, .004);
    const w = m.schale ? 1.75 : PI; setz(w, .76, (q) => { for (const s of [-1, 1]) { q.kugel(.085, f2, { x: s * .085, y: .02, sx: 1.05, sy: .7, sz: .4, rz: s * .35, art: 2, n: 12 }); q.blatt(.26, .035, f2, { x: s * .03, rx: PI - .12, rz: s * .22, art: 2, krumm: .1 }); } q.kugel(.035, f, { z: .02, art: 2, n: 8 }); }, .02);
  }
}

// ---------- Schuhe ----------
function schuhe(q, id, form, f, f2) {
  const M = MASSE[id].M, hoch = { stiefel: .3, pantoffel: .15 }[form] || .1;
  for (const s of [1, -1]) {
    const k = s > 0 ? "knieR" : "knieL", F = ell(.185 * s, .105, .055, .148, .105, .205), B = kap(.18 * s, .3, 0, .18 * s, .12, 0, .13, .122), w = [[KN[k], 1]], fuss = (x, y, z) => weichMin(F(x, y, z), B(x, y, z), .05);
    q.form((x, y, z) => weichMax(fuss(x, y, z) - .026, y - hoch, .02), [.185 * s - .2, -.05, -.22], [.185 * s + .2, .36, .32], .036, M, f, { b: f2, d: form === "stiefel" ? (x, y) => max(y - .245, .035 - y) : (x, y) => .045 - y, art: form === "stiefel" ? 0 : 2, gewicht: () => w, weg: (x, y, z) => fuss(x, y, z) < -.01 });
    if (form === "pantoffel") q.an(k).kugel(.045, f2, { x: -.185 * s * M, y: .2 * M, z: -.2 * M, art: 6, n: 10 });
  }
}

export const FORMEN = { waffe: { giraffe: Object.keys(STAB), leo: Object.keys(DECKEL), hase: Object.keys(MOEHRE) }, hut: Object.keys(HUT), gewand: ["kittel", "weste", "mantel", "panzer", "schaerpe", "blattkleid", "deckelpanzer", "schuerze"], schuhe: ["pantoffel", "stiefel", "sandale"], umhang: ["glatt", "saum", "flicken", "sterne", "federn", "tafel", "streifen"] };
/** Netz für alles, was der Held trägt. an: { waffe, hut, gewand, schuhe } als { form, farbe, farbe2, guete } oder leer */
export function kleide(id, an) {
  const q = new Zeug(), { waffe: w, hut: h, gewand: g, schuhe: c } = an;
  if (w) { q.g = w.guete || 0; const f = w.farbe, f2 = w.farbe2 || GOLD;
    if (id === "giraffe") (STAB[w.form] || STAB.pinsel)(q.an("waffeR"), f, f2);
    else if (id === "leo") { kelle(q.an("waffeR", 0, 0, 0, 0, 0, 0, 1.08), f, f2); (DECKEL[w.form] || DECKEL.deckel)(q.an("waffeL", 0, .02, -.09), f, f2); }
    else for (const s of ["R", "L"]) (MOEHRE[w.form] || MOEHRE.moehre)(q.an("waffe" + s, 0, 0, 0, 0, s === "R" ? PI : 0, 0, 1.05), f, f2); }
  if (h) { q.g = h.guete || 0; const [y, z, n, s] = MASSE[id].kopf; (HUT[h.form] || HUT.zipfel)(q.an("hals", 0, y, z, n, 0, 0, s), h.farbe, h.farbe2 || GOLD); }
  if (g) { q.g = g.guete || 0; q.an("koerper"); gewand(q, id, FORMEN.gewand.includes(g.form) ? g.form : "weste", g.farbe, g.farbe2 || GOLD); }
  if (c) { q.g = c.guete || 0; q.an("koerper"); schuhe(q, id, c.form, c.farbe, c.farbe2 || GOLD); }
  return q.P.length ? q.geo() : null;
}

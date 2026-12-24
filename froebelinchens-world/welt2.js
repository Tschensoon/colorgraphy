// Überberg: Zutaten der Landschaft von Gebiet 2 für welt.js. Tabellen, freie Flächen, Shaderstücke und neue Formen, in Gebiet 1 ungenutzt.
import { hoehe } from "./karte.js";
import { BACH, TEICHE, SEE, bachSpiegel } from "./karte2.js";
import { DINGPLAETZE2 } from "./orte-daten2.js";
import { SZENEN2 } from "./szenen2.js";
import { GRUPPEN2 } from "./werte2.js";
export { TEICHE, SEE };
const { PI, sin, cos, min, max, hypot, abs } = Math;

// ---------- Bäume: Nummern in ARTEN; 1 ist hier die Bergkiefer, 6 die Bananenstaude ----------
const WAHL = [[[.74, 1], [1, 2]], [[.6, 0], [.9, 3], [1, 2]], [[1, 4]], [[.42, 4], [.86, 6], [1, 7]]];   // je Gegend: bis Zufall, Art
export const baumArt = (l, u) => WAHL[l].find(([b]) => u <= b)[1];
export const DICHTE2 = [.10, .19, .11, .27], RIESE_WEG = [.03, .17, 0, .5], RIESE_WILD = [.02, .09, 0, .36];
export const FEST2 = [                                                              // Art, x, z, Größe, Farbe, Drehung
  [0, 11, 113.5, .85, .4, 0], [3, 27, 97, .85, .3, 1], [0, -28, 108, .85, .1, 0], [3, -13, 118, .8, .6, 2],
  [1, -127, 5, .8, .5, 0], [1, -99, 28, .72, .3, 1], [2, -124, 27, .7, .2, 2], [1, -160, -28, .8, .6, 1], [1, -153, -34, .95, .2, 2],
  [4, -48, -86, .85, .5, 0], [4, -76, -74, .95, .3, 2], [4, 58, -90, .9, .6, 1], [4, 98, -92, .85, .4, 3], [4, 127, -88, 1, .2, 1], [4, -130, -84, .9, .7, 2],
  [4, 149, 39, .95, .4, 3], [6, 128.5, 37, .9, .4, 0], [6, 150, 31, 1, .7, 2],
];
export const BOEGEN2 = [[88, -121, .5, .25], [-98, -124, .42, -.3], [152, -128, .62, .5]];   // Sandsteinbögen im Meer: x, z, Größe, Drehung

// ---------- Was frei bleibt ----------
const DINGE = DINGPLAETZE2.map((d) => [d.x, d.z, d.art === "ballon" || d.art === "gondel" ? 5 : 2.2]);
export const FREI2 = [[-38, 69, 7], [-54, 119, 5], [-48, 111, 5], [0, 78, 9], [13, 80, 7], [-10.5, 78, 6], [18, 95, 6], [22.5, 102.5, 6], [-21.5, 101.5, 6], [-14.5, 94.4, 7], [-120.5, 5, 7], [-107, 0, 6], [-143, 53, 6],
  [-70, -104, 14], [18, 116, 7], [-12, -119, 7], [0, -146, 34], ...DINGE, ...GRUPPEN2.flatMap((g) => g.slice(3).flat().map(([x, z]) => [x, z, 1])), ...TEICHE.map((t) => [t.x, t.z, max(t.a, t.b) + .8])];
// Schneisen ohne Bäume (Obstgarten, Rutsche) und ohne Riesen (Gondelseil, Blick vom Dorf zur Kellertür): Strecke, Halbmesser
const LICHT = [[56, 78, 60, 82, 22], [-84, -6, -62, -5, 5]], SCHNEISEN = [[-84, -6, 98, 18, 5], [-102, 16, -18, 86, 6], [2, 88, -12, -119, 5]];
const nah = (L, x, z) => { for (const [ax, az, bx, bz, r] of L) { const dx = bx - ax, dz = bz - az, t = min(1, max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); if (hypot(x - ax - dx * t, z - az - dz * t) < r) return true; } return false; };
export const schneise = (x, z, riese) => nah(LICHT, x, z) || riese && nah(SCHNEISEN, x, z);
const SCHNITTE = SZENEN2.flatMap((s) => s.schnitte.map(({ kamera: k, blick: b }) => { const l = hypot(b.x - k.x, b.z - k.z) || 1; return { k, l, dx: (b.x - k.x) / l, dz: (b.z - k.z) / l, st: (b.y - k.y) / l }; }));
/** Verstellt etwas mit Halbmesser r und Höhe h in einer Szene das Bild zwischen Kamera und Schauplatz? */
export function imBlick(x, z, r, h) {
  const oben = hoehe(x, z) + h;
  for (const { k, l, dx, dz, st } of SCHNITTE) { const ex = x - k.x, ez = z - k.z, t = ex * dx + ez * dz; if (t < -r - 1.5 || t > l + 2) continue; if (abs(ex * dz - ez * dx) < r + .6 + max(t, 0) * .17 && oben > k.y + st * t - max(t, 0) * .16 - .3) return true; }
  return false;
}

// ---------- Beiwerk je Gegend: [Summenwahrscheinlichkeit, Name, kleinste, größte, Sichtweite] ----------
export const PFLANZEN2 = [
  [[.26, "busch", .7, 1.15, 55], [.36, "farn", .8, 1.2, 40], [.56, "staude", .7, 1.2, 36], [.68, "fliege", .5, 1, 56], [.80, "kristall", .6, 1.3, 60], [1, "fels", .4, 1.15, 60]],
  [[.32, "busch", .75, 1.25, 55], [.48, "kuerbis", .6, 1.25, 52], [.68, "farn", .9, 1.4, 42], [.78, "staude", .7, 1.2, 36], [.93, "fliege", .55, 1.3, 58], [1, "fels", .35, .9, 56]],
  [[.34, "scherbe", .8, 1.7, 46], [.58, "koralle", .7, 1.5, 56], [.74, "staude", .7, 1.2, 36], [.84, "schilf", .8, 1.2, 46], [1, "fels", .4, 1.2, 60]],
  [[.26, "blattwerk", .8, 1.4, 50], [.48, "farn", 1, 1.7, 44], [.74, "orchidee", .8, 1.35, 44], [.84, "busch", .75, 1.2, 52], [.92, "leucht", .8, 1.3, 48], [1, "fels", .4, 1, 56]],
];
export const UFER2 = [[.42, "scherbe", .9, 1.8, 46], [.72, "koralle", .8, 1.6, 56], [.84, "schilf", .8, 1.2, 46], [1, "fels", .4, 1, 58]];
export const KETTENBUSCH = [.4, .3, .12, .35];                                         // Anteil der Büsche mit Lichtern

// ---------- Neue Formen ----------
/** Bergkiefer: runde Polster übereinander */
export const kiefer = (Form, n) => new Form().rohr([[0, -.6, 0], [.08, 1, 0], [0, 2.4, 0]], .36, .26, n ? 7 : 4, 2, 0, [.6, .75], .25)
  .krone([[0, 2.5, 0, 1.75], [1.15, 2.2, .3, .95], [-1.1, 2.25, .4, .95], [.1, 2.2, -1.15, .95], [0, 2.2, 1.2, .9], [0, 4.3, 0, 1.5], [.8, 4, -.5, .8], [-.75, 4.1, .5, .8], [0, 5.9, 0, 1.15], [0, 7.3, 0, .82], [0, 8.4, 0, .5], [0, 9.2, 0, .24]], n ? 7 : 3, { streck: 2.2, blaetter: n ? 110 : 0, blattGr: .46, wind: .7 });
/** Bananenstaude: kurzer Stamm, breite Blätter, rosa Blüte */
export function banane(Form, n) {
  const f = new Form().rohr([[0, -.5, 0], [.12, 1.4, 0], [.05, 2.8, 0]], .34, .2, n ? 8 : 5, n ? 3 : 1, 0, [.6, .95], .16), B = n ? 10 : 7, K = n ? 7 : 4;
  for (let i = 0; i < B; i++) {
    const w = i * 2.4, c = cos(w), s = sin(w), L = 3.1 + .5 * sin(i * 1.7), H = 2.9 - i * .16, o = [.05, 2.6, 0], m = [];
    for (let k = 0; k <= K; k++) { const t = k / K, r = L * (t - .16 * t * t), y = o[1] + H * t * 1.7 - L * .95 * t * t, br = .74 * sin(PI * min(1, t * .88 + .08)) ** .7, z = n && k % 2 ? .84 : 1;
      m.push([-1, 0, 1].map((q) => f.v([o[0] + c * r - s * q * br * z, y + (q ? .16 * br : 0), o[2] + s * r + c * q * br * z], [-s * q * .4 - c * .2, .9, c * q * .4 - s * .2], [q ? 1 : 2, .55 + .45 * t, t * 1.3, 1], o))); }
    for (let k = 1; k <= K; k++) for (const q of [0, 1]) { const [a, b, c2, d] = [m[k - 1][q], m[k - 1][q + 1], m[k][q], m[k][q + 1]]; f.i.push(a, b, c2, c2, b, d); }
  }
  return f.dreh([[.02, -.5], [.2, -.3], [.25, 0], [.13, .3], [.02, .5]], n ? 7 : 4, [.7, 2.5, .75], 3, 1, .5, [.35, -1, .35], .4);
}
/** Lianen mit Orchideen an den Ästen der Riesen; der Shader lässt sie nur im Glashauswald stehen */
export function lianen(f, n) {
  for (const [w, L, y, lang] of n ? [[.9, 2.4, 9, 4.6], [.75, 3.5, 9, 3.2], [3.4, 2.8, 11, 6], [3.2, 3.9, 10.8, 4], [5.2, 2.2, 8.4, 3.8], [1.6, 1.5, 8.6, 5]] : [[.9, 2.8, 9, 4.4]]) {
    const x = cos(w) * L, z = sin(w) * L, K = n ? 6 : 3; let a = null;
    for (let k = 0; k <= K; k++) { const t = k / K, px = x + .3 * sin(t * 5 + w), py = y - lang * t, b = [f.v([px - .045, py, z], [0, .3, 1], [4, .8, t * 2, 0], [x, y, z]), f.v([px + .045, py, z], [0, .3, 1], [4, .8, t * 2, 0], [x, y, z])]; if (a) f.i.push(a[0], b[0], a[1], a[1], b[0], b[1]); a = b;
      if (k && n) for (const q of [-1, 1]) { const g = .26 + .1 * sin(k * 3 + w), v = (p) => f.v(p, [0, .5, .8], [4, 1, t * 2.4, 0], [x, y, z]), A = v([px, py, z]), B = v([px + q * g, py + .12, z + .08]), C = v([px + q * g, py - .2, z + .08]), D = v([px + q * g * 2, py - .1, z + .1]); f.i.push(A, C, B, B, C, D); } }
    if (n) f.dreh([[.01, -.1], [.26, .1], [.17, .02], [.01, .05]], 5, [x + .3 * sin(5 + w), y - lang, z + .05], 5, 1, 1, [0, -.5, 1], 2, [x, y, z]);
  }
  return f;
}
/** Beiwerk. Arten im Shader: 10 Scherbe, 11 Koralle, 12 Kristall, 13 Orchideenblüte, 14 Kürbis */
export function muster2(M, m, zf) {
  M.scherbe = [0, 1, 2].map((k) => { const f = m(); for (let i = 0; i < 4; i++) { const w = i * 2.4 + k, r = i ? .3 + .1 * i : 0, s = i ? .12 + .14 * zf() : .3; f.dreh([[.55, -.12, .6], [1, .18, .8], [.86, .46], [.45, .6], [0, .64]], i ? 7 : 10, cos(w) * r, sin(w) * r, 10, s); } return f; });
  M.koralle = [0, 1, 2].map((k) => { const f = m(); if (k === 2) { for (let i = 0; i < 6; i++) { const w = i * 2.4, r = i ? .22 + .03 * i : 0, h = .1 * (i % 3); f.dreh([[.10, -.1, .5], [.12, .5 + h, .8], [.17, .72 + h], [.12, .8 + h], [.05, .7 + h, .4]], 7, cos(w) * r, sin(w) * r, 11, 1.1); } return f; }
    const ast = (x, y, z, dx, dy, dz, l, r, t) => { const b = f.p.length / 3, S = 5; for (let i = 0; i <= 2; i++) { const u = i / 2, R = r * (1 - .35 * u); for (let j = 0; j <= S; j++) { const w = j / S * 2 * PI; f.v(x + dx * l * u + cos(w) * R, y + dy * l * u, z + dz * l * u + sin(w) * R, cos(w), .2, sin(w), 11, .55 + .45 * min(1, y + l * u), 0, 0, u); } if (i) for (let j = 0; j < S; j++) { const a = b + (i - 1) * (S + 1) + j; f.i.push(a, a + S + 1, a + 1, a + 1, a + S + 1, a + S + 2); } }
      const ex = x + dx * l, ey = y + dy * l, ez = z + dz * l, top = f.v(ex, ey + r * .7, ez, 0, 1, 0, 11, 1); for (let j = 0; j < S; j++) f.i.push(b + 2 * (S + 1) + j, top, b + 2 * (S + 1) + j + 1);
      if (t) for (const q of [-1, 1]) { const a = Math.atan2(dz, dx) + q * .9 + zf() * .8 - .4, n = .62; ast(ex, ey - r * .4, ez, cos(a) * n, .8, sin(a) * n, l * .72, r * .72, t - 1); } };
    for (let i = 0; i < 3; i++) { const w = i * 2.1 + k; ast(cos(w) * .1, -.05, sin(w) * .1, cos(w) * .4, .9, sin(w) * .4, .42, .085, i ? 1 : 2); } return f; });
  M.kristall = [0, 1].map((k) => { const f = m(); for (let i = 0; i < 6; i++) { const w = i * 2.4 + k, r = i ? .2 + .045 * i : 0, h = i ? .35 + .4 * zf() : 1.15, d = i ? .1 + .05 * zf() : .19, nx = cos(w) * (i ? .38 : .08), nz = sin(w) * (i ? .38 : .08), x = cos(w) * r, z = sin(w) * r;
    for (let j = 0; j < 6; j++) { const a = j / 6 * 2 * PI, b = (j + 1) / 6 * 2 * PI, mi = (a + b) / 2, P = (t, y, q) => f.v(x + cos(t) * d * q + nx * y, y, z + sin(t) * d * q + nz * y, cos(mi), y > h * .9 ? .8 : .1, sin(mi), 12, max(.4, .6 + .4 * y / h), 0, j / 6, max(0, y / h / 1.12)), A = P(a, -.1, .8), B = P(b, -.1, .8), C = P(a, h * .8, 1), D = P(b, h * .8, 1), E = P(mi, h * 1.12, 0); f.i.push(A, C, B, B, C, D, C, E, D); } } return f; });
  M.orchidee = [0, 1].map((k) => { const f = m(); for (let i = 0; i < 6; i++) f.blatt(0, 0, i * 2.4 + k, .62, .3, .1, 1.25, 3, 1, .3); for (let q = 0; q < 2; q++) { const w = q * 2.6 + k, c = cos(w), s = sin(w); f.blatt(0, 0, w, .75, 1.1, .02, .55, 5, 1, .6);
    for (let i = 0; i < 5; i++) { const t = .5 + i * .115, x = c * .75 * t, z = s * .75 * t, y = 1.1 * (t * 1.6 - .55 * t * t), g = .15 - .012 * i, o = f.v(x, y, z + .05, 0, .3, 1, 13, 1, .6 * t, 0, 0); let l = -1; for (let j = 0; j <= 10; j++) { const a = j / 10 * 2 * PI + .3, R = g * (j % 2 ? .5 : 1.15), e = f.v(x + cos(a) * R, y + sin(a) * R, z + .02 + (j % 2 ? .02 : 0), cos(a) * .3, .3 + sin(a) * .3, 1, 13, .9, .6 * t, 1, j / 10); if (l >= 0) f.i.push(o, l, e); l = e; } } } return f; });
  M.kuerbis = [0, 1].map((k) => { const f = m(); for (const [x, z, s] of k ? [[0, 0, .5], [.72, .3, .3], [-.6, .36, .24]] : [[0, 0, .62]]) f.dreh([[.2, .04, .4], [.8, .08, .55], [1, .42, .85], [.86, .78], [.42, .92, .9], [.1, .84, .5]], s > .4 ? 16 : 10, x, z, 14, s).dreh([[.13, .8, .5], [.08, 1.16, .9], [0, 1.18]], 5, x, z, 1, s); for (let i = 0; i < 4; i++) f.blatt(.2, .1, i * 1.7 + k, .7, .3, .16, 1.3, 3, 1, .3); return f; });
  M.blattwerk = [0, 1, 2].map((k) => { const f = m(); for (let i = 0; i < 8; i++) f.blatt(0, 0, i * 2.4 + k, .8 + .35 * zf(), 1.15 - .09 * i, .27, .98, 5, 1, .5); return f; });
}

// ---------- Shaderstücke. L = Gewichte Alm, Goldlaub, Küste, Glashaus ----------
export const GL2 = {
  vor: /* glsl */`vec3 herbst(float f){return f<.26?vec3(.93,.24,.13):f<.52?vec3(1.,.49,.10):f<.82?vec3(1.,.76,.14):vec3(.64,.72,.18);}
vec3 scherbe(float f){return f<.2?vec3(.16,.80,.76):f<.4?vec3(1.,.42,.46):f<.58?vec3(1.,.74,.22):f<.76?vec3(.42,.82,.40):f<.9?vec3(.36,.52,1.):vec3(.74,.46,.96);}
vec3 wiese(vec3 h,vec4 L,float r){h=mix(h,vec3(.60,.66,.17),L.y*smoothstep(.38,.62,r)*.72);return mix(h,mix(h,uA1,.34),L.x*smoothstep(.6,.8,r)*.5);}   // grüne Flecken im Gold, rosa Schimmer auf der Alm
`,
  erde: `G.y*vec3(.84,.54,.33)+G.z*vec3(.98,.80,.56)+G.x*vec3(.86,.62,.44)+G.w*vec3(.84,.60,.40)+dorf*vec3(.50,.44,.22)+mue*vec3(.52,.28,.30)`,
  saum: `G.x*vec3(.24,.42,.16)+(G.y+dorf)*vec3(.48,.28,.08)+G.z*vec3(.62,.50,.24)+G.w*vec3(.10,.32,.12)+mue*vec3(.40,.16,.24)`,
  hang: `mix(L.x*vec3(.60,.38,.42)+L.y*vec3(.60,.36,.26)+L.z*vec3(.78,.46,.38)+L.w*vec3(.40,.36,.20),L.x*vec3(.92,.66,.56)+L.y*vec3(.90,.64,.40)+L.z*vec3(1.,.82,.58)+L.w*vec3(.66,.62,.32),smoothstep(.0,1.,.5+.3*sin(w.y*2.3+gg.g*2.6)+.2*sin(w.y*5.1+gg.r*3.))*.8+.1)*(.80+.36*f.g)`,
  // liegendes Blatt: x Deckung, y Licht, z Schatten, w Zufall
  blatt: /* glsl */`vec4 blatt(vec2 p,float mass,float anteil,float px){vec2 q=p*mass,z=floor(q),a=h2(z+7.);float k=h1(z+27.),w=k*39.,r=.24+.12*a.x,da=1.-step(anteil,h1(z+15.)),aa=max(px*mass/r,.05);
 vec2 d=fract(q)-.5-(a-.5)*.3;d=mat2(cos(w),sin(w),-sin(w),cos(w))*d/r;float b=(1.-d.x*d.x)*(.44+.12*sin(d.x*9.)),e=abs(d.y);
 return vec4((1.-smoothstep(b-aa,b+aa*.3,e))*step(abs(d.x),1.)*da,(.66+.34*smoothstep(0.,.10,e))*(.86+.28*a.y),(1.-smoothstep(.2,1.1,length(d*vec2(.9,1.6)+vec2(.1,.25))))*da,k);}
`,
  // Laub, Flaum, Blüten und Scherben, die auf dem Boden liegen
  streu: `if(t<46.){float an=.62*L.y+.16*L.x+.26*L.w+.30*L.z*(1.-smoothstep(1.2,2.2,gr.r));vec4 s1,s2;
   if(L.z>.5){s1=kiesel(p+23.,3.3,an,px);s2=kiesel(p*mat2(.8,.6,-.6,.8)+51.,2.3,an*.8,px);}else{s1=blatt(p+23.,3.1,an,px);s2=blatt(p*mat2(.8,.6,-.6,.8)+51.,2.2,an*.8,px);}
   vec3 z1=L.y>.5?herbst(s1.w):L.z>.5?scherbe(s1.w):L.w>.5?mix(uA1,vec3(1.,.82,.4),step(.6,s1.w)):vec3(1.,.94,.86),z2=L.y>.5?herbst(fract(s2.w*3.7)):L.z>.5?scherbe(fract(s2.w*3.7)):L.w>.5?mix(uA1,vec3(1.),.4):vec3(1.,.72,.74);
   c*=1.-(.34*s1.z+.34*s2.z)*scharf;c=mix(c,z1*(.62+.45*s1.y),s1.x*(.35+.6*scharf));c=mix(c,z2*(.62+.45*s2.y),s2.x*(.35+.6*scharf));}`,
  berge: `dot(uLjetzt,vec4(spitz*1.75,weich*.85+spitz*.1,insel*.85,weich*.95))`,
  gluehen: `bf=mix(bf,mix(vec3(1.,.60,.56),uSonne,.35),uLjetzt.x*smoothstep(.45,1.,(vo.y-vu)/max(vg-vu,.001))*(.62-.3*f));`,        // Alpenglühen auf den Gipfeln
  halm: `sp=mix(sp,mix(uHell,uSonne,.35),L.x*smoothstep(.45,.8,a.b)*.6);sp=mix(sp,mix(uHell,vec3(.80,.96,.30),.45),L.w*(.2+.6*halm.w));`,
  wolle: `if(L.x>.5&&teil.x>.4)c=mix(beleuchte(vec3(1.,.95,.88)*(.92+.10*teil.y),lichtfleck(p)),vec3(1.,.93,.86),.45);`,
  baum: `vec3 hl=herbst(f);
 if(uArt<.5)a=hl;else if(uArt<1.5){a=mix(vec3(.07,.40,.30),vec3(.34,.62,.24),f);st=vec3(.42,.25,.17);}
 else if(uArt<2.5)a=f<.45?mix(uA1,vec3(1.),.18):f<.7?mix(vec3(1.,.62,.36),vec3(1.),.12):f<.88?vec3(1.,.80,.36):mix(uA3,vec3(1.),.2);
 else if(uArt<3.5)a=mix(vec3(1.,.82,.18),vec3(.98,.55,.12),f);
 else if(uArt>5.5&&uArt<6.5){a=mix(vec3(.14,.54,.22),vec3(.54,.80,.20),f);st=vec3(.52,.48,.20);}
 else if(uArt>6.5&&uArt<7.5){a=mix(vec3(.12,.46,.26),uHell,.4*f);st=vec3(.38,.24,.16);}
 else if(uArt>7.5){a=L.y*hl+L.w*mix(vec3(.08,.40,.20),vec3(.36,.68,.18),f)+L.x*mix(vec3(.16,.44,.28),vec3(.42,.62,.24),f)+L.z*vec3(.3,.6,.25);st=mix(vec3(.46,.27,.18),vec3(.36,.27,.16),L.w);}`,
  baumNach: `if(uArt>5.5&&uArt<6.5){gl=daten.x>2.5?.6:0.;if(daten.x>2.5)fa=f<.6?uA1:vec3(1.,.62,.2);}if(daten.x>3.5){gl=0.;fa=daten.x>4.5?(f<.5?mix(uA1,vec3(1.),.15):vec3(1.,.82,.34)):mix(vec3(.20,.54,.16),vec3(.48,.76,.24),f);}`,
  gruen: `gn=L.y*(f<.36?vec3(.88,.32,.14):f<.68?vec3(.98,.62,.14):vec3(.50,.60,.18))+L.x*mix(vec3(.22,.50,.26),vec3(.54,.70,.26),f)+L.z*mix(vec3(.18,.52,.38),vec3(.52,.74,.30),f)+L.w*mix(vec3(.07,.44,.24),vec3(.42,.76,.22),f);`,
  stein: `(L.y*vec3(.76,.52,.38)+L.x*vec3(.76,.54,.58)+L.z*vec3(.94,.70,.52)+L.w*vec3(.58,.50,.32))*(.85+.3*f)`,
  dinge: `if(A>9.5)fa=A<10.5?scherbe(f):A<11.5?(f<.36?vec3(1.,.36,.38):f<.6?vec3(1.,.60,.22):f<.8?vec3(.70,.38,.92):vec3(.14,.74,.70)):A<12.5?(f<.4?vec3(1.,.56,.72):f<.75?vec3(.66,.52,1.):vec3(.40,.84,.94)):A<13.5?(f<.45?uA1:f<.7?vec3(1.,.95,.92):f<.88?vec3(.74,.40,.96):vec3(1.,.72,.24)):mix(vec3(1.,.50,.10),vec3(1.,.68,.18),f);`,
  dingeF: `if(A>9.5){if(A<10.5)gl=.22;else if(A<11.5)a*=.86+.3*uf.y;else if(A<12.5){a=mix(a,vec3(1.),.45*uf.y);gl=.34;}else if(A<13.5){a=mix(uA2*.4+vec3(.7,.5,.1),a,smoothstep(.16,.34,uf.x));gl=.2;}else a*=.62+.44*abs(sin(uf.x*25.13));}`,
  glanz: `if(A>9.5&&A<12.5&&(A<10.5||A>11.5)){float sp=pow(max(dot(reflect(-V,N),uSun),0.),24.);c+=vec3(1.,.94,.80)*(sp*.9+.35*ra*ra*ra);c+=a*pow(max(dot(-V,uSun),0.),2.)*.35;}`,
  // treibendes Laub, Flaum, Blütenstaub
  treiben: `va=0.;vr=0.;if(fract(s*17.)<.72*la.y){va=1.;vr=s*40.+uUhr*(1.2+s*2.);c=herbst(fract(s*23.));gr=.13+.09*fract(s*11.);vf=vec4(c*(.9+.25*sin(vr*1.7)),smoothstep(1.5,4.,t)*(1.-smoothstep(32.,43.,t)));}
  else if(fract(s*17.)<.6*la.x){va=2.;c=vec3(1.,.95,.90);gr=.09+.06*fract(s*11.);vf=vec4(c,.8*smoothstep(1.5,4.,t)*(1.-smoothstep(28.,42.,t)));}
  else vf.rgb=mix(vf.rgb,vec3(.95,1.,.55),la.w*.6);`,
  dampf: `if(saat.y>2.5){va=3.;vr=s*6.3+uUhr*.12*(s-.5);float ho=fract(uUhr*.055*(1.+floor(s*3.)*.3)+s*7.);w=position+vec3(sin(ho*4.+s*20.)*.7+ho*.9,ho*4.6,cos(s*30.)*.4);t=length(w-cameraPosition);gr=saat.z*(.6+1.2*ho);vf=vec4(mix(uSonne,vec3(1.),.7),.34*smoothstep(0.,.2,ho)*(1.-smoothstep(.45,1.,ho))*(1.-smoothstep(50.,75.,t))*smoothstep(2.,7.,t)
   *(1.-.72*smoothstep(129.,132.,w.x)*(1.-smoothstep(146.,149.,w.x))*smoothstep(18.,21.,w.z)*(1.-smoothstep(36.,39.,w.z))));}`,   // vor Teekannenfels und Gewächshaus nur ein Hauch
  punktF: `if(va>.5){vec2 q=mat2(cos(vr),sin(vr),-sin(vr),cos(vr))*(gl_PointCoord*2.-1.);float a;
 if(va<1.5){float b=(1.-q.x*q.x)*.5,e=abs(q.y);a=(1.-smoothstep(b-.10,b+.001,e))*step(abs(q.x),1.)*vf.a;gl_FragColor=vec4(vf.rgb*(.80+.30*smoothstep(0.,.12,e))*a,a);return;}
 float r=dot(q,q);if(va<2.5){a=exp(-r*3.5)*(1.-smoothstep(.7,1.,r))*vf.a;gl_FragColor=vec4(vf.rgb*a,a*.85);return;}
 a=(1.-smoothstep(.1,1.,r))*smoothstep(.15,.75,textureLod(uRausch,q*.16+vr,1.).r+.35*(1.-r))*vf.a;gl_FragColor=vec4(vf.rgb*a,a*.8);return;}`,
};

// ---------- Teiche und Mostbach ----------
/** Baut die Wasserflächen im Land, WF = Fragmentshader des Wassers. Attribut lauf: x quer, y längs, z Gefälle. */
export function binnenwasser({ T, mat, WF }) {
  const m = mat(/* glsl */`attribute vec3 lauf;varying vec3 w,vl;void main(){w=position;vl=lauf;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, WF, {}, { transparent: true, depthWrite: false }), alle = [];
  const netz = (p, l, i) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("lauf", new T.Float32BufferAttribute(l, 3)); g.setIndex(i); g.computeBoundingSphere(); const n = new T.Mesh(g, m); n.renderOrder = 22; alle.push(n); };
  const scheibe = (t, p = [], l = [], i = []) => { const b = p.length / 3; p.push(t.x, t.h, t.z); l.push(0, 0, 0); for (let r = 1; r <= 2; r++) for (let j = 0; j < 28; j++) { const w = j / 28 * 2 * PI, a = b + 1 + (r - 1) * 28 + j, c = b + 1 + (r - 1) * 28 + (j + 1) % 28; p.push(t.x + cos(w) * (t.a + 1.6) * r / 2, t.h, t.z + sin(w) * (t.b + 1.6) * r / 2); l.push(0, 0, 0); r === 1 ? i.push(b, c, a) : i.push(a - 28, c - 28, a, a, c - 28, c); } return [p, l, i]; };
  netz(...scheibe(TEICHE[0])); netz(...scheibe(TEICHE[1]));
  // Bach als Band entlang einer weichen Linie, am Ende der Mühlteich
  const k = new T.CatmullRomCurve3(BACH.map(([x, z]) => new T.Vector3(x, 0, z)), false, "centripetal"), n = 130, P = new T.Vector3(), D = new T.Vector3(), V = new T.Vector3(), p = [], l = [], idx = []; let s = 0, y0 = 0;
  const ende = TEICHE[2], drin = (t) => hypot((P.x - t.x) / t.a, (P.z - t.z) / t.b) < .8; let reihen = 0;   // im Mühlteich hört das Band auf, sonst läge Wasser doppelt
  for (let i = 0; i <= n; i++) { k.getPoint(i / n, P); if (drin(ende)) continue; k.getTangent(i / n, D); const y = bachSpiegel(P.x, P.z)[1], ds = reihen ? P.distanceTo(V) : 1, ab = reihen ? max(0, (y0 - y) / ds) : 0; if (reihen) s += ds; V.copy(P); y0 = y; for (const q of [-1, 0, 1]) { p.push(P.x - D.z * q * 2.6, y, P.z + D.x * q * 2.6); l.push(q, s + .01, ab); } if (reihen++) for (const q of [0, 1]) { const a = (reihen - 2) * 3 + q; idx.push(a, a + 1, a + 3, a + 3, a + 1, a + 4); } }
  netz(...scheibe({ ...ende, h: ende.h - .012 }, p, l, idx));
  return alle;
}

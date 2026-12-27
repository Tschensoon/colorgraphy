// Hindernisse, Törtchen, Booster, Schutzblase, Schilder, Bodenpfeile und Tafeln im Farbenwind-Look.
// Jedes Ding ist ein einziges Netz mit Farben je Punkt (ein Zeichenaufruf), jede Form wird einmal gebaut und geteilt.
// Törtchen aller Wegabschnitte zeichnet ein gemeinsamer Vorrat: drei Zeichenaufrufe für alle zusammen.
import { U as LU } from "./rennt/kern.js?v=1";
import { sofort, vorladen } from "./studio-modell.js?v=1";
export function stilHindernisse(T, H) {
  const { STIL, F, formNetz, weihnachten, handy } = H;
  const PI = Math.PI, { sin, cos, abs, min, max, hypot, pow, sqrt } = Math;
  const wahl = (l) => l[Math.floor(Math.random() * l.length)];
  const klemme = (v) => max(0, min(1, v)), weichstufe = (a, b, v) => { v = klemme((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const lin = {}, L = (hex) => lin[hex] || (lin[hex] = (() => { const c = new T.Color(hex); return [c.r, c.g, c.b]; })());
  const mische = (a, b, t) => { a = typeof a === "string" ? L(a) : a; b = typeof b === "string" ? L(b) : b; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  const folge = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };   // eigene feste Zahlenfolge für Formen

  // ---------- Materialien ----------
  // art: x = Eigenleuchten, y = Glanz, z = Ausschlag beim Pendeln (Meter), w = Phase
  const farbe = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72 });
  farbe.onBeforeCompile = (sh) => {
    STIL.haken(sh); sh.uniforms.uBau = LU.uBau;
    sh.vertexShader = "attribute vec4 art; varying vec3 vArt; varying vec3 vOrt, vLage; uniform float sZeit;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      vArt = vec3( art.xy, art.z == 0.0 ? max( - art.w, 0.0 ) : 0.0 ); vOrt = position; vLage = normal; transformed.z += art.z * sin( sZeit * 2.0 + art.w );`);
    sh.fragmentShader = "varying vec3 vArt; varying vec3 vOrt, vLage; uniform sampler2D uBau;\n" + sh.fragmentShader
      // Oberfläche aus den Fotokacheln: Brauntöne sind Holz, alles andere Stein, Lack oder Putz
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec3 bL = abs( vLage ); vec2 bQ = bL.y > max( bL.x, bL.z ) ? vOrt.xz : bL.x > bL.z ? vec2( vOrt.z, -vOrt.y ) : vec2( vOrt.x, -vOrt.y );
        float bH = smoothstep( .10, .24, ( diffuseColor.r - diffuseColor.b ) * step( diffuseColor.g, diffuseColor.r * .72 ) * step( diffuseColor.b, diffuseColor.g ) ), bS = texture2D( uBau, bQ * .45 ).b, bR = texture2D( uBau, ( bL.y > .8 ? bQ : bQ.yx * vec2( 1.0, 1.0 ) ) * vec2( .5, 1.1 ) ).r;
        float bF = mix( mix( .62 + .74 * bS, .35 + 1.25 * bR, bH ), 1.0, max( vArt.x, vArt.y * .8 ) ); 
        // Modelle aus Blender nennen ihre Oberfläche selbst (siehe studio/quellen/modell/werkstatt.py):
        // 1 glatt, 2 Holz (Maserung längs x), 3 Stoff, 4 Zuckerguss, 5 Stein, 6 Stroh, 7 Holz (Maserung längs y)
        float bM = floor( vArt.z + .5 ), bG = 1.0 - smoothstep( .004, .016, fwidth( bQ.x ) + fwidth( bQ.y ) );
        if ( bM > 6.5 ) bF = .52 + .92 * texture2D( uBau, vec2( bQ.y * .35, bQ.x * 1.5 ) ).r;
        else if ( bM > 5.5 ) bF = .60 + .80 * texture2D( uBau, vec2( bQ.x * .5, bQ.y * 3.0 ) ).r;
        else if ( bM > 4.5 ) bF = .58 + .84 * texture2D( uBau, bQ * .6 ).b;
        else if ( bM > 3.5 ) bF = 1.0 + bG * .10 * sin( bQ.x * 61.0 + sin( bQ.y * 47.0 ) * 2.0 ) * sin( bQ.y * 53.0 );
        else if ( bM > 2.5 ) bF = 1.0 + bG * .16 * sin( bQ.x * 190.0 ) * sin( bQ.y * 190.0 );
        else if ( bM > 1.5 ) bF = .52 + .92 * texture2D( uBau, vec2( bQ.x * .35, bQ.y * 1.5 ) ).r;
        else if ( bM > .5 ) bF = 1.0;
        diffuseColor.rgb *= bF;`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix( bM > 4.5 || bM < .5 ? roughnessFactor : bM > 3.5 ? .38 : bM > 2.5 ? .95 : bM > 1.5 ? .8 : .6, .16, vArt.y );")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * ( vArt.x * .8 + .02 + .16 * sNacht );");
  };
  farbe.customProgramCacheKey = () => "stil-dinge";

  const maler = (vertex, fragment, opt = {}, eigen = {}) => new T.ShaderMaterial({
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...STIL.U, ...eigen }, fog: true,
    vertexShader: `#include <common>\n#include <fog_pars_vertex>\nuniform float sZeit;\n${vertex}`,
    fragmentShader: `#include <common>\n#include <fog_pars_fragment>\n${fragment}`, ...opt });
  const ENDE = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n";
  const DECKEND = { transparent: true, depthWrite: false };

  // weicher Schein: Vierecke, die immer zur Kamera zeigen (position = Mitte, ecke = Ecke und Größe)
  const schein = maler(`attribute vec3 ecke; attribute vec3 color; varying vec2 vE; varying vec3 vF; varying float vP;
    void main() { vE = ecke.xy; vF = color;
      #ifdef USE_INSTANCING
        vec4 m = instanceMatrix * vec4( position, 1.0 ); vP = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 1.3;
      #else
        vec4 m = vec4( position, 1.0 ); vP = position.x * 2.1;
      #endif
      vec4 mvPosition = modelViewMatrix * m; mvPosition.xy += ecke.xy * ecke.z; mvPosition.z += .15;
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`, `varying vec2 vE; varying vec3 vF; varying float vP;
    void main() { float r = length( vE ), puls = .88 + .12 * sin( sZeit * 3.0 + vP );
      float a = pow( max( 1.0 - r, 0.0 ), 1.7 ) * .62 * puls;
      float st = max( 0.0, 1.0 - abs( vE.x * vE.y ) * 90.0 ) * pow( max( 1.0 - r, 0.0 ), 2.2 ) * .5 * puls;
      gl_FragColor = vec4( vF * ( a + st ), a * .38 );
      #ifdef TONE_MAPPING   // ohne Nachbearbeitung wird vor dem Mischen nach sRGB gewandelt: Schein sonst zu grell
        gl_FragColor.rgb = pow( max( gl_FragColor.rgb, 0.0 ), vec3( 2.2 ) );
      #endif
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #ifdef USE_FOG
        gl_FragColor *= 1.0 - smoothstep( fogFar * .45, fogFar * .9, length( vStil ) );
      #endif
    }`, { ...DECKEND, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
  function scheinForm(liste) {                             // liste: [x, y, z, Größe, Farbe]
    const p = [], e = [], c = [], i = [];
    liste.forEach(([x, y, z, g, f], n) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(x, y, z); e.push(a, b, g); c.push(...L(f)); } i.push(n * 4, n * 4 + 1, n * 4 + 2, n * 4, n * 4 + 2, n * 4 + 3); });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("ecke", new T.Float32BufferAttribute(e, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); g.setIndex(i);
    g.computeBoundingSphere(); g.boundingSphere.radius += 1.5; g.userData.geteilt = true; return g;
  }

  // Pfütze und Eis: spiegeln den Himmel, heller Saum hebt sie vom Weg ab. uv = Lage in der Fläche (-1 bis 1)
  const wasser = (eis) => maler(`varying vec2 vU; varying vec3 vW;
    void main() { vU = uv; vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`, `varying vec2 vU; varying vec3 vW;
    void main() {
      vec2 p = vW.xz; float t = sZeit;
      ${eis ? `
      vec2 q = abs( vU ); float r = pow( pow( q.x, 6.0 ) + pow( q.y, 6.0 ), 1.0 / 6.0 ) + .035 * sin( p.x * 4.1 + p.y * 3.0 ) + .02 * sin( p.y * 9.0 - p.x * 5.0 );
      vec2 k = p + .22 * vec2( sin( p.y * 2.3 ), sin( p.x * 2.9 ) );
      float riss = min( abs( sin( k.x * 1.9 + k.y * .8 ) ), min( abs( sin( k.x * -1.1 + k.y * 1.7 + 1.3 ) ), abs( sin( k.y * 2.6 + k.x * .4 + .5 ) ) + .02 ) );
      vec3 n = normalize( vec3( .04 * sin( p.x * 3.0 + p.y ), 1.0, .04 * cos( p.y * 3.4 ) ) );
      vec3 tief = vec3( .07, .42, .66 ), flach = vec3( .28, .74, .86 );
      float saum = smoothstep( .72, .93, r );` : `
      float w = atan( vU.y, vU.x ), r = length( vU ) + .05 * sin( w * 3.0 + 1.0 ) + .035 * sin( w * 5.0 - .6 ) + .012 * sin( w * 9.0 + t );
      vec2 z = vec2( 0.0 );
      for ( int i = 0; i < 3; i ++ ) { float f = float( i ), a = fract( t * .55 + f * .37 ); vec2 d = vU * vec2( 3.0, 1.0 ) - vec2( ( f - 1.0 ) * 1.7, .3 * sin( f * 4.0 ) ); float l = length( d ), wl = sin( ( l - a * 1.1 ) * 26.0 ) * exp( - pow( ( l - a * 1.1 ) * 7.0, 2.0 ) ) * ( 1.0 - a ); z += d / max( l, .05 ) * wl; }
      vec3 n = normalize( vec3( .05 * sin( p.x * 5.0 + t * 1.6 ) + z.x * .22, 1.0, .05 * cos( p.y * 6.0 - t * 1.3 ) + z.y * .22 ) );
      vec3 tief = vec3( .035, .16, .42 ), flach = vec3( .12, .48, .72 );
      float saum = smoothstep( .80, .885, r ) * ( 1.0 - smoothstep( .93, .97, r ) );`}
      if ( r > 1.0 ) discard;
      vec3 blick = normalize( vStil ), nv = normalize( mat3( viewMatrix ) * n ), sp = reflect( blick, nv );
      float fr = .06 + .5 * pow( 1.0 - max( dot( - blick, nv ), 0.0 ), 3.0 );
      vec3 hell = mix( vec3( 1.0 ), sMitte + .25, .35 + .5 * sNacht );
      vec3 c = mix( tief, flach, smoothstep( .1, .95, r ) ) * hell;
      c = mix( c, sHimmel( sp ), fr );
      c += sLicht * ( pow( max( dot( sp, sSonne ), 0.0 ), 90.0 ) * .9 );
      ${eis ? `c = mix( c, vec3( .93, .99, 1.0 ) * hell, ( 1.0 - smoothstep( .0, .035, riss ) ) * .75 * ( 1.0 - saum ) ); c += .10 * smoothstep( .4, 0.0, abs( fract( ( p.x + p.y ) * .45 ) - .5 ) );
      c = mix( c, vec3( .97, .99, 1.0 ) * hell, saum * .92 ); float a = .95 * ( 1.0 - smoothstep( .95, 1.0, r ) );`
      : `c = mix( c, vec3( .95, .99, 1.0 ) * hell, saum * .5 ); float a = .96 * ( 1.0 - smoothstep( .95, 1.0, r ) );`}
      gl_FragColor = vec4( c, a );${ENDE}}`, { ...DECKEND, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const matPfuetze = wasser(false), matEis = wasser(true);

  // Quallen: durchscheinende Schirme mit hellem Rand, pumpen und schweben (gl: x = Fadenanteil, y = Phase, z = Mitte quer)
  const matQualle = maler(`attribute vec3 color; attribute vec4 art; varying vec3 vN, vF, vP; varying float vA;
    void main() { float ph = sZeit * 2.2 + art.w, pu = sin( ph * 2.0 ); vec3 q = position; q.y -= 1.76; q.x -= art.z;
      float faden = art.y; q.xz *= 1.0 - pu * .07 * ( 1.0 - faden * .6 ); q.y *= 1.0 + pu * .08;
      q.x += faden * .06 * sin( sZeit * 3.0 + q.y * 9.0 + art.w ); q.z += faden * .05 * cos( sZeit * 2.6 + q.y * 8.0 );
      q.y += 1.76 + sin( ph ) * .06; q.x += art.z; vF = color; vA = art.x; vec4 mvPosition = modelViewMatrix * vec4( q, 1.0 );
      vN = normalMatrix * normal; vP = mvPosition.xyz; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`, `varying vec3 vN, vF, vP; varying float vA;
    void main() { vec3 n = normalize( vN ), v = normalize( - vP ); if ( dot( n, v ) < 0.0 ) n = - n;
      float k = 1.0 - max( dot( n, v ), 0.0 ), l = .75 + .35 * dot( n, sHoch );
      float tag = 1.0 - sNacht; l *= 1.0 - .3 * tag; vec3 f = mix( vF, vF * vF, .25 * tag );
      vec3 c = f * l + ( mix( vF, vec3( 1.0, .86, .95 ), .7 ) ) * pow( k, 2.2 ) * ( 1.1 - .75 * tag ) + sLicht * pow( k, 3.0 ) * max( dot( n, sSonne ) + .4, 0.0 ) * .7;
      gl_FragColor = vec4( c, mix( .72 + .22 * tag + .28 * k * ( 1.0 - tag ), 1.0, vA ) );${ENDE}}`, { transparent: true, side: T.DoubleSide });

  // Schutzblase: Seifenhaut mit Farbschlieren, in der Mitte fast unsichtbar
  const matBlase = maler(`varying vec3 vN, vP, vO; void main() { vO = position; vec3 q = position * ( 1.0 + .012 * sin( position.y * 5.0 + sZeit * 4.0 ) ); vec4 mvPosition = modelViewMatrix * vec4( q, 1.0 ); vN = normalMatrix * normal; vP = mvPosition.xyz; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`, `varying vec3 vN, vP, vO;
    void main() { vec3 n = normalize( vN ), v = normalize( - vP ); float k = 1.0 - max( dot( n, v ), 0.0 );
      float s = vO.y * 3.4 + sin( vO.x * 3.0 + sZeit * .9 ) * .8 + sin( vO.z * 4.0 - sZeit * .7 ) * .6 + k * 5.0;
      vec3 film = .62 + .38 * cos( s + vec3( 0.0, 2.1, 4.2 ) );
      vec3 c = mix( vec3( .55, .86, 1.0 ), film, .42 );
      float glanz = pow( max( dot( reflect( - v, n ), normalize( sHoch * .9 + vec3( - .75, .2, .35 ) ) ), 0.0 ), 160.0 );
      float a = .02 + .72 * pow( k, 3.0 ) + .10 * film.r * k * k + glanz * .5;
      gl_FragColor = vec4( c * a + glanz * .45 + sLicht * .35 * pow( k, 4.0 ), a * .75 );
      #ifdef TONE_MAPPING   // ohne Nachbearbeitung wird vor dem Mischen nach sRGB gewandelt: Schein sonst zu grell
        gl_FragColor.rgb = pow( max( gl_FragColor.rgb, 0.0 ), vec3( 2.2 ) );
      #endif
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, { ...DECKEND, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });

  // Bodenpfeil: mit dem Pinsel gemalt, ein Lichtstreif läuft in Laufrichtung (uv.x = Weg entlang, uv.y = quer)
  const matBodenPfeil = maler(`varying vec2 vU; void main() { vU = uv; vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 ); gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`, `varying vec2 vU;
    void main() { float l = vU.x, q = vU.y, faser = .5 + .5 * sin( q * 15.0 + sin( l * 5.0 ) * 2.0 );
      float a = 1.0 - smoothstep( .88 + .06 * sin( l * 13.0 + q * 2.0 ), 1.0, abs( q ) );
      a *= smoothstep( - .02, .16 + .16 * faser, l );
      vec3 c = mix( vec3( .10, .02, .34 ), vec3( .34, .02, .42 ), smoothstep( .1, 1.0, l ) );
      c = mix( c, vec3( 1.0, .45, .55 ), .05 * faser + .6 * exp( - pow( ( fract( l * .5 - sZeit * .75 ) - .5 ) * 7.0, 2.0 ) ) );
      c = mix( c, vec3( 1.0, .80, .26 ), smoothstep( .56, .68, abs( q ) ) );   // dunkler Pfeil mit hellem Rand: lesbar auf hellem und dunklem Weg
      c *= mix( 1.0, .85, sNacht ); gl_FragColor = vec4( c, a * .96 );${ENDE}}`, { ...DECKEND, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });

  // ---------- Baukasten: viele Formen zu einem Netz ----------
  const V = new T.Vector3(), N = new T.Vector3(), M4 = new T.Matrix4(), M3 = new T.Matrix3(), Q = new T.Quaternion(), E = new T.Euler(), P3 = new T.Vector3(), S3 = new T.Vector3();
  function bau() {
    const pos = [], nor = [], col = [], art = [], idx = [];
    const b = {
      // f: Farbe "#…", Verlauf [unten, oben] oder Funktion (x, y, z, nx, ny, nz im fertigen Raum) → [r, g, b]
      dazu(g, f, o = {}) {
        const s = o.s ?? 1, start = pos.length / 3, p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
        M4.compose(P3.set(o.x || 0, o.y || 0, o.z || 0), Q.setFromEuler(E.set(o.rx || 0, o.ry || 0, o.rz || 0, o.ordnung || "XYZ")), Array.isArray(s) ? S3.set(...s) : S3.set(s, s, s));
        if (o.in) M4.premultiply(o.in);
        M3.getNormalMatrix(M4); const dreht = M4.determinant() < 0;
        let y0 = 1e9, y1 = -1e9;
        for (let i = 0; i < p.count; i++) {
          V.fromBufferAttribute(p, i).applyMatrix4(M4); N.fromBufferAttribute(n, i).applyMatrix3(M3).normalize();
          pos.push(V.x, V.y, V.z); nor.push(N.x, N.y, N.z); y0 = min(y0, V.y); y1 = max(y1, V.y);
        }
        for (let i = 0; i < p.count; i++) {
          const k = (start + i) * 3; let r;
          if (f === undefined) r = [c.getX(i), c.getY(i), c.getZ(i)];
          else if (typeof f === "function") r = f(pos[k], pos[k + 1], pos[k + 2], nor[k], nor[k + 1], nor[k + 2]);
          else if (typeof f[0] === "number") r = f;
          else if (Array.isArray(f)) r = mische(f[0], f[1], (pos[k + 1] - y0) / max(y1 - y0, 1e-4));
          else r = L(f);
          col.push(r[0], r[1], r[2]);
          const a = o.pendel; art.push(o.glut || 0, o.glanz || 0, a ? a(pos[k], pos[k + 1], pos[k + 2]) : o.az || 0, o.phase || 0);
        }
        const ix = g.index ? g.index.array : [...Array(p.count).keys()];
        for (let i = 0; i < ix.length; i += 3) dreht ? idx.push(start + ix[i], start + ix[i + 2], start + ix[i + 1]) : idx.push(start + ix[i], start + ix[i + 1], start + ix[i + 2]);
        return b;
      },
      // eingebackene Verschattung: unten und an der Unterseite kühl und dunkler, oben etwas heller
      schatten(tiefe = .35, staerke = .5) {
        for (let i = 0; i < pos.length; i += 3) {
          const u = 1 - weichstufe(0, tiefe, pos[i + 1]), d = klemme(-nor[i + 1]) * .5, t = klemme(max(u * .8, d)) * staerke, h = 1 + .10 * klemme(nor[i + 1]);
          col[i] *= (1 - t * .85) * h; col[i + 1] *= (1 - t) * h; col[i + 2] *= (1 - t * .55) * h;
        }
        return b;
      },
      fertig() {
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
        g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.setAttribute("art", new T.Float32BufferAttribute(art, 4)); g.setIndex(idx);
        g.computeBoundingSphere(); g.userData.geteilt = true; return g;
      },
    };
    return b;
  }
  const lager = {};
  const einmal = (name, f) => lager[name] || (lager[name] = f());
  const netz = (g, m = farbe) => { const k = new T.Mesh(g, m); k.castShadow = k.receiveShadow = m === farbe; return k; };

  // Sparsame Form für die Ferne: Punkte im 7-cm-Raster zusammenlegen, zusammengefallene Dreiecke weglassen
  function fernForm(g, raster = .07, ab = 700) {
    if (g.userData.fern !== undefined) return g.userData.fern; const n0 = g.index ? g.index.count / 3 : 0;
    if (n0 < ab || !g.attributes.art) return g.userData.fern = null;
    const a = g.attributes, platz = new Map(), neu = [], summe = [], P = a.position, N = a.normal, C = a.color, A = a.art;
    for (let i = 0; i < P.count; i++) {
      const s = [Math.round(P.getX(i) / raster), Math.round(P.getY(i) / raster), Math.round(P.getZ(i) / raster)].join(); let k = platz.get(s);
      if (k === undefined) { k = summe.length; platz.set(s, k); summe.push(new Float64Array(17)); summe[k].set([N.getX(i), N.getY(i), N.getZ(i)], 14); } neu.push(k); const q = summe[k];
      [P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), C.getX(i), C.getY(i), C.getZ(i), A.getX(i), A.getY(i), A.getZ(i), A.getW(i), 1].forEach((v, j) => { q[j] += v; });
    }
    const ix = [], da = new Set(), I = g.index.array;
    for (let i = 0; i < I.length; i += 3) { const x = neu[I[i]], y = neu[I[i + 1]], z = neu[I[i + 2]]; if (x === y || y === z || x === z) continue; const s = [x, y, z].sort((p, q) => p - q).join(); if (da.has(s)) continue; da.add(s); ix.push(x, y, z); }
    // dünne Blätter: Vorder- und Rückseite heben sich auf, dann gilt die Richtung des ersten Punkts (sonst schwarz)
    for (const q of summe) if (hypot(q[3], q[4], q[5]) < .15 * q[13]) for (let j = 0; j < 3; j++) q[3 + j] = q[14 + j] * q[13];
    const f = new T.BufferGeometry(), teil = (von, b) => new T.Float32BufferAttribute(summe.flatMap(q => { const r = []; for (let j = 0; j < b; j++) r.push(q[von + j] / q[13]); return r; }), b);
    f.setAttribute("position", teil(0, 3)); f.setAttribute("normal", teil(3, 3)); f.setAttribute("color", teil(6, 3)); f.setAttribute("art", teil(9, 4)); f.setIndex(ix); f.computeBoundingSphere();
    f.userData.geteilt = true; f.userData.nah = g; f.userData.fern = f; return g.userData.fern = f;
  }
  // Schlagschatten feiner Figuren: die Schattenkarte bekommt eine grobe Form (nur Punkte im 6-cm-Raster), im Bild bleibt sie unsichtbar (Ebene 1, siehe aufbauen in lauf.js)
  const matSchatten = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, fog: false });
  function schattenForm(g, raster = .06) {
    if (g.userData.schatten) return g.userData.schatten;
    const P = g.attributes.position, platz = new Map(), neu = [], pos = [], ix = [];
    for (let i = 0; i < P.count; i++) { const q = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v / raster) * raster), s = q.join(); let k = platz.get(s); if (k === undefined) { k = pos.length / 3; platz.set(s, k); pos.push(...q); } neu.push(k); }
    const I = g.index ? g.index.array : null, n = I ? I.length : P.count, da = new Set();
    for (let i = 0; i < n; i += 3) { const [x, y, z] = [0, 1, 2].map(j => neu[I ? I[i + j] : i + j]); if (x === y || y === z || x === z) continue; const s = [x, y, z].sort((p, q) => p - q).join(); if (!da.has(s)) { da.add(s); ix.push(x, y, z); } }
    const f = new T.BufferGeometry(); f.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); f.setIndex(ix); f.computeBoundingSphere(); f.userData.geteilt = true; f.userData.schatten = f; return g.userData.schatten = f;
  }
  function schattenSparen(gruppe) {
    const liste = []; gruppe.traverse(k => { if (k.isMesh && k.castShadow && !k.isSkinnedMesh && !k.isInstancedMesh && k.material !== matSchatten && !Array.isArray(k.material) && (k.geometry.index ? k.geometry.index.count : k.geometry.attributes.position.count) > 1500) liste.push(k); });
    for (const k of liste) { const s = new T.Mesh(schattenForm(k.geometry), matSchatten); s.castShadow = true; s.name = "schatten"; s.layers.set(1); k.castShadow = false; k.add(s); }
  }
  // tauscht in einer Gruppe die Formen: nah genau, ab 10 m sparsam, ab 95 m (im Dunst) gar nicht
  function stufen(gruppe, x, z) {
    for (const o of gruppe.children) {
      const d = hypot(o.position.x - x, o.position.z - z), fern = d > 10;
      if (o.userData.weit !== (d > 95)) { o.userData.weit = d > 95; for (const k of o.children) k.visible = d <= 95; }
      if (o.userData.fern !== fern) { o.userData.fern = fern; o.traverse(k => { if (k.isMesh) { const g = k.geometry, w = fern ? fernForm(g) : g.userData.nah; if (w) k.geometry = w; } }); }
    }
  }

  // ---------- Grundformen ----------
  const kugel = (a = 20, b = 14) => einmal(`kugel${a},${b}`, () => new T.SphereGeometry(1, a, b));
  // Quader mit runden Kanten
  const rund = (w, h, d, r) => einmal(`rund${w},${h},${d},${r}`, () => {
    const g = new T.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal, halb = [w / 2, h / 2, d / 2];
    for (let i = 0; i < p.count; i++) {
      const q = [p.getX(i), p.getY(i), p.getZ(i)].map((v, a) => { const k = Math.round((v + .5) * 5), e = halb[a]; return [-e, -e + r * .3, -e + r, e - r, e - r * .3, e][k]; });
      const inn = q.map((v, a) => max(-halb[a] + r, min(halb[a] - r, v))), t = q.map((v, a) => v - inn[a]), l = hypot(...t) || 1;
      p.setXYZ(i, inn[0] + t[0] / l * r, inn[1] + t[1] / l * r, inn[2] + t[2] / l * r); n.setXYZ(i, t[0] / l, t[1] / l, t[2] / l);
    }
    return g;
  });
  // bauchige flache Form aus einem Umriss r(w), in der xy-Ebene, Dicke ±d
  function kissen(umriss, d, seg = 40, ringe = 5) {
    const pos = [], idx = [];
    for (const s of [1, -1]) {
      const st = pos.length / 3; pos.push(0, 0, s * d);
      for (let j = 1; j <= ringe; j++) { const q = sin(j / ringe * PI / 2), z = s * d * pow(max(0, 1 - q * q), .55); for (let i = 0; i < seg; i++) { const w = i / seg * PI * 2, r = umriss(w) * q; pos.push(sin(w) * r, cos(w) * r, z); } }
      const id = (j, i) => st + 1 + (j - 1) * seg + i % seg, v = (a, b, c) => s > 0 ? idx.push(a, c, b) : idx.push(a, b, c);
      for (let i = 0; i < seg; i++) v(st, id(1, i), id(1, i + 1));
      for (let j = 1; j < ringe; j++) for (let i = 0; i < seg; i++) { v(id(j, i), id(j + 1, i), id(j + 1, i + 1)); v(id(j, i), id(j + 1, i + 1), id(j, i + 1)); }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const sternUmriss = (a, z = 5, tief = .46) => (w) => a * (1 - tief + tief * pow(.5 + .5 * cos(w * z), 1.15));
  // runder Strich entlang von Punkten, mit runden Enden
  function strich(b, punkte, r, f, o = {}) {
    const k = new T.CatmullRomCurve3(punkte.map(p => new T.Vector3(...p)), false, "catmullrom", o.spannung ?? .5), seg = o.seg || max(4, punkte.length * 4), rad = o.rad || 8, ru = typeof r === "function" ? r : () => r;
    const g = new T.TubeGeometry(k, seg, 1, rad), p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const t = Math.floor(i / (rad + 1)) / seg, q = ru(t) - 1; p.setXYZ(i, p.getX(i) + n.getX(i) * q, p.getY(i) + n.getY(i) * q, p.getZ(i) + n.getZ(i) * q); }
    b.dazu(g, f, o);
    if (o.enden !== false) for (const [q, t] of [[punkte[0], 0], [punkte[punkte.length - 1], 1]]) { V.set(...q); b.dazu(kugel(rad, 6), f, { ...o, x: q[0], y: q[1], z: q[2], s: ru(t) }); }
    g.dispose(); return b;
  }
  const dreh = (punkte, seg = 24) => new T.LatheGeometry(punkte.map(([x, y]) => new T.Vector2(x, y)), seg);
  // Blatt: gewölbt, Spitze nach +x, Länge 1
  const blatt = einmal("blatt", () => {
    const pos = [], idx = [], n = 3;
    for (let i = 0; i <= n; i++) { const t = i / n, b = .30 * pow(sin(PI * pow(t, .8)), .85) + .004, h = .20 * sin(t * PI); pos.push(t, h, -b, t, h - .07 * (1 - t), 0, t, h, b); }
    for (let i = 0; i < n; i++) for (const a of [0, 1]) { const k = i * 3 + a; idx.push(k, k + 1, k + 3, k + 1, k + 4, k + 3); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = pos.length / 3, nn = [...g.attributes.normal.array], p2 = [...pos, ...pos.map((v, i) => v - (i % 3 === 1 ? .012 : 0))], i2 = [...idx]; for (let i = 0; i < idx.length; i += 3) i2.push(idx[i] + m, idx[i + 2] + m, idx[i + 1] + m);
    const e = new T.BufferGeometry(); e.setAttribute("position", new T.Float32BufferAttribute(p2, 3)); e.setAttribute("normal", new T.Float32BufferAttribute([...nn, ...nn.map(v => -v)], 3)); e.setIndex(i2); return e;
  });
  // Schneehaube auf einem liegenden oder flachen Ding (Weihnachten)
  const haube = (b, breite, y, tief, o = {}) => b.dazu(kugel(26, 8), (x, yy, z, nx, ny) => mische("#a9b6e6", "#ffffff", klemme(ny * .6 + .45)), { y, s: [breite / 2, .07, tief], ...o });

  // ---------- Bauklötze / Geschenke ----------
  const KLOTZ = [["#f0281e", "#ffd9a8"], ["#1668e0", "#fff0c4"], ["#ffab00", "#c8262e"], ["#0a9a70", "#fff3c0"], ["#7a34e0", "#ffd84a"], ["#f03c8c", "#fff4e0"]];
  const ZEICHEN = [
    (b, f, o) => b.dazu(einmal("zStern", () => kissen(sternUmriss(.2), .05, 30, 3)), f, o),
    (b, f, o) => b.dazu(einmal("zKreis", () => kissen(() => .16, .05, 22, 3)), f, o),
    (b, f, o) => b.dazu(einmal("zHerz", () => kissen((w) => { const a = abs(w > PI ? w - 2 * PI : w); return .13 + .075 * sin(min(a, 1.2) / 1.2 * PI / 2) - .02 * weichstufe(1.2, 2.4, a) + .055 * weichstufe(2.5, PI, a); }, .05, 32, 3)), f, o),
    (b, f, o) => b.dazu(einmal("zDreieck", () => kissen((w) => .15 + .032 * cos(w * 3), .05, 27, 3)), f, o),
  ];
  function kloetze(nr) {
    const z = folge(nr * 97 + 13), b = bau(), reihe = [0, 1, 2, 3, 4, 5].sort(() => z() - .5);
    for (let i = 0; i < 3; i++) {
      const [f, h] = KLOTZ[reihe[i]], ry = (z() - .5) * .6, x = (z() - .5) * .1, tz = (z() - .5) * .1, y = .25 + i * .5;
      b.dazu(rund(.84, .5, .84, .085), (px, py, pz, nx, ny) => mische(mische(f, "#4a2a86", .22), mische(f, "#ffffff", .03), klemme((py - y) * 1.1 + .55 + ny * .12)), { x, y, z: tz, ry, glanz: .35 });
      const zeichen = ZEICHEN[Math.floor(z() * 4)];
      for (let s = 0; s < 4; s++) { const w = ry + s * PI / 2; zeichen(b, h, { x: x + sin(w) * .42, y, z: tz + cos(w) * .42, ry: w, glut: .12 }); }
    }
    return b.schatten(.3, .55).fertig();
  }
  const PAKET = [["#e6323c", "#ffe3a0"], ["#2c7be8", "#ffffff"], ["#1fa870", "#ffd45c"], ["#ffb727", "#e6323c"], ["#c93a8c", "#fff0d8"]];
  function geschenke(nr) {
    const z = folge(nr * 61 + 7), b = bau(), reihe = [0, 1, 2, 3, 4].sort(() => z() - .5);
    for (let i = 0; i < 3; i++) {
      const [f, h] = PAKET[reihe[i]], g = [.84, .78, .7][i], y = .25 + i * .5, o = { x: (z() - .5) * .1, z: (z() - .5) * .1, ry: (z() - .5) * .7 };
      b.dazu(rund(g, .49, g, .05), (px, py, pz, nx, ny) => mische(mische(f, "#3a1f70", .25), mische(f, "#ffffff", .03), klemme((py - y) * 1.1 + .55 + ny * .12)), { ...o, y, glanz: .3 });
      const band = (py) => mische(mische(h, "#8a5fae", .25), h, klemme((py - y) * 2 + .5));
      b.dazu(rund(g + .02, .505, .13, .03), (x, py) => band(py), { ...o, y, glanz: .6, glut: .08 }); b.dazu(rund(.13, .505, g + .02, .03), (x, py) => band(py), { ...o, y, glanz: .6, glut: .08 });
      if (i === 2) {
        const sch = einmal("schlaufe", () => { const t = new T.TorusGeometry(.11, .04, 8, 18); t.scale(1.25, .8, 1.5); return t; });
        for (const s of [-1, 1]) b.dazu(sch, h, { x: o.x + s * .13 * cos(o.ry), y: y + .31, z: o.z - s * .13 * sin(o.ry), ry: o.ry, rz: s * .45, glanz: .6, glut: .1 });
        b.dazu(kugel(10, 8), h, { x: o.x, y: y + .28, z: o.z, s: [.07, .06, .07], glanz: .6 });
      }
    }
    return b.schatten(.3, .55).fertig();
  }

  // ---------- Bälle ----------
  const BALL = ["#ff4f5e", "#fff3dc", "#2fa8ff", "#ffc62e", "#fff3dc", "#25bf94"];
  function ball() {
    const b = bau(), r = .45, seg = 6, m = new T.Matrix4();
    m.compose(new T.Vector3(0, r, 0), new T.Quaternion().setFromEuler(new T.Euler(.75, .3, .45)), new T.Vector3(1, 1, 1));
    for (let i = 0; i < 6; i++) {                          // sechs pralle Bahnen, an den Nähten leicht eingezogen
      const g = new T.SphereGeometry(r, seg, 18, i / 6 * PI * 2, PI / 3), p = g.attributes.position;
      const rand = []; for (let j = 0; j < p.count; j++) { const u = (j % (seg + 1)) / seg, h = 1 - .035 * pow(abs(u * 2 - 1), 6); p.setXYZ(j, p.getX(j) * h, p.getY(j), p.getZ(j) * h); rand.push(pow(abs(u * 2 - 1), 8)); }
      let j = 0; b.dazu(g, (x, y) => { const f = mische(mische(BALL[i], "#4a2a86", .22), BALL[i], weichstufe(.02, .55, y)); return mische(f, mische(BALL[i], "#4a2a86", .5), rand[j++] * .55); }, { in: m, glanz: .8, glut: .05 });
    }
    for (const s of [-1, 1]) b.dazu(kugel(14, 6), "#fff8ea", { y: s * (r - .008), s: [.1, .022, .1], in: m, glanz: .7 });
    return b.fertig();
  }
  function christbaumkugel(f) {
    const b = bau(), r = .45;
    b.dazu(new T.SphereGeometry(r, 30, 22), (x, y, z) => {
      const h = (y - r) / r, w = Math.atan2(z, x), zack = .10 * abs(((w * 8 / PI) % 2 + 2) % 2 - 1), band = abs(h) < .30 && abs(h) > .22 ? 1 : 0, muster = abs(h - (zack - .05) * 1.6) < .055 ? 1 : 0;
      return mische(mische(mische(f, "#2c1560", .45), mische(f, "#ffffff", .1), weichstufe(-1, .6, h)), "#fff1cf", max(band, muster) * .92);
    }, { y: r, glanz: 1, glut: .06 });
    b.dazu(dreh([[0, .13], [.075, .125], [.1, .09], [.1, 0], [.105, -.02]], 16), ["#b8791f", "#ffe08a"], { y: .89, glanz: 1, glut: .15 });
    b.dazu(new T.TorusGeometry(.055, .016, 6, 14), "#ffd873", { y: 1.055, glanz: 1, glut: .15 });
    return b.fertig();
  }

  // ---------- Balken: umgefallener Stamm über die ganze Breite ----------
  function balken(breite) {
    const b = bau(), z = folge(41), R = .215, seg = 22, l = 26, pos = [], idx = [];
    for (let i = 0; i <= l; i++) for (let j = 0; j < seg; j++) {
      const x = (i / l - .5) * breite, w = j / seg * PI * 2, r = R * (1 + .05 * sin(x * 2.3 + 1) + .035 * sin(w * 3 + x * 1.7) + .05 * abs(sin(w * 5.5 + sin(x * 1.3) * .8)) + .10 * pow(abs(x) / (breite / 2), 8));
      pos.push(x, .235 + cos(w) * r, sin(w) * r);
    }
    for (let i = 0; i < l; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, c = i * seg + (j + 1) % seg; idx.push(a, c, a + seg, c, c + seg, a + seg); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    b.dazu(g, (x, y, zz, nx, ny) => {
      const w = Math.atan2(zz, y - .235), rille = pow(abs(sin(w * 5.5 + sin(x * 1.3) * .8)), 1.4), licht = klemme(ny * .55 + .5);
      const rinde = mische(mische("#5a2c3a", "#8f4a34", licht), mische("#b5683a", "#f0b06a", licht), rille * .75 + .1);
      return mische(rinde, mische("#3f8f4a", "#b6dc4e", licht), weichstufe(.72, .95, ny + .18 * sin(x * 2.1 + 2)) * .9 * (weihnachten ? 0 : 1));
    });
    const scheibe = kissen((w) => .24 * (1 + .03 * sin(w * 3)), .03, 24, 6);
    for (const s of [-1, 1]) b.dazu(scheibe, (x, y, zz) => { const q = hypot(y - .235, zz); return mische("#ffe2ac", "#d98d4e", .5 + .5 * sin(q * 95) * (q < .2 ? 1 : .2) * .8 + (q > .21 ? .3 : 0)); }, { x: s * (breite / 2 + .005), y: .235, ry: s * PI / 2, glut: .08 });
    // Aststümpfe, Pilze, Blätter
    for (const [x, w] of [[-1.55, .7], [.95, -.6], [1.9, .9]]) { strich(b, [[x, .33, sin(w) * .1], [x + .07, .47, sin(w) * .24]], (t) => .075 - .02 * t, ["#7a3f38", "#d98a50"], { seg: 3, enden: false }); b.dazu(kugel(10, 6), "#ffdca4", { x: x + .07, y: .47, z: sin(w) * .24, s: [.056, .022, .056], rx: sin(w) * .8 }); }
    if (!weihnachten) for (const [x, q, s] of [[-.62, .16, 1], [-.45, .19, .7], [2.2, .17, .85]]) {
      b.dazu(dreh([[0, 0], [.03, 0], [.022, .09], [0, .1]], 10), "#fff1d6", { x, y: .33, z: q, s, rx: .5 });
      b.dazu(dreh([[.0, .035], [.08, .03], [.085, .045], [.065, .085], [0, .11]], 16), ["#e23b40", "#ff7058"], { x, y: .36 + .03 * s, z: q + .03 * s, s, rx: .5, glanz: .4, glut: .1 });
    }
    b.schatten(.22, .6);
    if (weihnachten) for (const [x, br] of [[-1.7, 1.7], [.1, 2.1], [2, 1.3]]) haube(b, br, .425, .17, { x, z: .01 });
    else for (let i = 0; i < 9; i++) b.dazu(blatt, mische("#3f9a48", "#c4e45a", z()), { x: (z() - .5) * breite * .9, y: .42, z: (z() - .5) * .2, s: .16 + z() * .08, ry: z() * 6, rz: .5 });
    return b.fertig();
  }

  // ---------- Pfütze und Eis ----------
  function flaeche(bx, bz, ring) {
    const pos = [], uv = [], idx = [], n = 8, m = 4;       // genügend Punkte für den Dunst
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, v = j / m * 2 - 1; pos.push(u * bx, 0, v * bz); uv.push(u, v); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere(); g.userData.geteilt = true; return g;
  }

  // ---------- Turnstange zum Drunterducken ----------
  function stange(breite) {
    const b = bau();
    // Polsterrolle mit breiten Streifen: Warnmuster, das man auf Entfernung liest
    const n = 11, l = (breite + .1) / n;
    for (let i = 0; i < n; i++) { const f = i % 2 ? "#fff3dc" : "#ec1c2c"; b.dazu(rund(l * 1.02, .2, .2, .075), (x, y) => mische(mische(f, "#5a2a8a", .3), f, weichstufe(1.35, 1.52, y)), { x: -(breite + .1) / 2 + (i + .5) * l, y: 1.45, glanz: .3, glut: .12 }); }
    for (const s of [-1, 1]) {
      strich(b, [[s * breite / 2, .02, 0], [s * breite / 2, .8, 0], [s * breite / 2, 1.6, 0]], (t) => .1 - .02 * t, ["#1d5fc4", "#59b8ff"], { seg: 6, rad: 12, glanz: .5 });
      b.dazu(kugel(14, 10), ["#f09a1c", "#ffe27a"], { x: s * breite / 2, y: 1.66, s: .13, glanz: .7, glut: .15 });
      b.dazu(kugel(16, 8), ["#5a3aa8", "#8a6ae0"], { x: s * breite / 2, y: .02, s: [.26, .1, .26] });
    }
    const RINGE = ["#ffc62e", "#25bf94", "#b07cff", "#ff7ab0", "#2fa8ff", "#ffc62e", "#25bf94"], ring = einmal("turnring", () => new T.TorusGeometry(.105, .03, 6, 14));
    RINGE.forEach((f, i) => { const x = -breite / 2 + .6 + i * (breite - 1.2) / 6; b.dazu(ring, mische(f, "#ffffff", .08), { x, y: 1.22, ry: .5, glanz: .6, glut: .15, pendel: (px, y) => (1.4 - y) * .25, phase: i * .8 }); strich(b, [[x, 1.38, 0], [x, 1.31, 0]], .014, "#fff3dc", { seg: 1, rad: 5, enden: false }); });
    b.schatten(.4, .5);
    if (weihnachten) for (const [x, q] of [[-1.6, 1.5], [.4, 1.9], [2.1, 1.1]]) haube(b, q, 1.545, .085, { x });
    return b.fertig();
  }

  // ---------- Rollendes: Heuballen und Schneeball (Mitte im Ursprung, dreht um die Querachse) ----------
  function heuballen() {
    const b = bau(), z = folge(77), r = .7, h = 1.15 / 2, seg = 36;
    const mantel = dreh([[r - .1, -h], [r - .03, -h + .03], [r, -h + .11], [r + .01, -.2], [r + .01, .2], [r, h - .11], [r - .03, h - .03], [r - .1, h]], seg);
    const p = mantel.attributes.position; for (let i = 0; i < p.count; i++) { const w = Math.atan2(p.getZ(i), p.getX(i)), q = 1 + .018 * sin(w * 9 + p.getY(i) * 6) + .012 * sin(w * 17); p.setXYZ(i, p.getX(i) * q, p.getY(i), p.getZ(i) * q); }
    mantel.computeVertexNormals();
    b.dazu(mantel, (x, y, zz) => { const w = Math.atan2(zz, y); return mische("#d98a22", "#ffd766", .5 + .32 * sin(w * 18 + sin(x * 7) * 1.4) + .18 * sin(w * 7)); }, { rz: PI / 2, glut: .04 });
    // Stirnseiten: aufgerolltes Heu als Spirale
    const st = new T.BufferGeometry(), pos = [], idx = [], ringe = 14;
    for (let j = 0; j <= ringe; j++) for (let i = 0; i <= seg; i++) { const w = i / seg * PI * 2, q = j / ringe * (r - .1); pos.push(cos(w) * q, .02 * sin(q * 42 + w) - .02, sin(w) * q); }
    for (let j = 0; j < ringe; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i; idx.push(a, a + 1, a + seg + 1, a + 1, a + seg + 2, a + seg + 1); }
    st.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); st.setIndex(idx); st.computeVertexNormals();
    for (const s of [-1, 1]) b.dazu(st, (x, y, zz) => { const q = hypot(y, zz), w = Math.atan2(zz * s, y); return mische("#b8681c", "#ffdf80", .5 + .5 * sin(q * 42 - w * s)); }, { x: s * h, rz: -s * PI / 2, glut: .04 });
    for (const x of [-.3, .3]) b.dazu(new T.TorusGeometry(r + .012, .022, 6, 36), "#e24b52", { x, ry: PI / 2 });
    for (let i = 0; i < 70; i++) { const w = z() * PI * 2, x = (z() - .5) * 1.05, q = r - .01; b.dazu(blatt, mische("#e8a032", "#fff0a8", z()), { x, y: cos(w) * q, z: sin(w) * q, s: [.1 + z() * .1, .3, .07], rx: w - PI / 2, ry: z() * 6, ordnung: "XYZ" }); }
    return b.fertig();
  }
  function schneeball() {
    const b = bau(), z = folge(31), r = .5, g = new T.SphereGeometry(r, 32, 24), p = g.attributes.position;
    const hoehe = (x, y, zz) => 1 + .05 * sin(x * 7 + 1) * cos(y * 6) + .04 * sin(zz * 9 + x * 4) + .02 * sin(y * 15 + zz * 11);
    for (let i = 0; i < p.count; i++) { const q = hoehe(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q, p.getZ(i) * q); }
    g.computeVertexNormals();
    b.dazu(g, (x, y, zz) => mische("#7fa2ec", "#f6fbff", weichstufe(.46, .54, hypot(x, y, zz))), { glanz: .25, glut: .05 });
    // mitgerollte Zweige und Beeren: heben den Ball vom Schnee ab
    for (let i = 0; i < 9; i++) {
      const u = z() * 2 - 1, w = z() * 6.28, k = sqrt(1 - u * u), n = new T.Vector3(k * cos(w), u, k * sin(w)), m = new T.Matrix4().compose(n.clone().multiplyScalar(r * .97), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n), new T.Vector3(1, 1, 1));
      if (i < 6) { for (const [ry, s] of [[0, .34], [.6, .25], [-.6, .25]]) b.dazu(blatt, ["#1f6a58", "#54b074"], { in: m, ry: ry + i, s: [s, .5, s * .6] }); }
      b.dazu(kugel(10, 8), ["#c81e3c", "#ff6a5a"], { in: m, x: i < 6 ? .03 : 0, y: .02, s: .055, glanz: .8, glut: .15 });
    }
    return b.fertig();
  }

  // ---------- Tiere: weiche Körper aus einem Formfeld ----------
  const tier = (feld, a, z, s, f) => formNetz(feld, a, z, s, f);
  const auge = (b, x, y, z, r, o = {}) => { for (const s of [-1, 1]) { b.dazu(kugel(10, 8), "#1c1228", { x: s * x, y, z, s: r, glanz: 1, ...o }); b.dazu(kugel(6, 5), "#ffffff", { x: s * (x + r * .25), y: y + r * .4, z: z - r * .75, s: r * .32, glut: .8, ...o }); } };
  const bein = (b, x, z, h, f, gr = 1) => { strich(b, [[x, h, z], [x, .03, z]], .018 * gr, f, { seg: 2, rad: 6 }); for (const w of [-.55, 0, .55]) strich(b, [[x, .02, z], [x + sin(w) * .08 * gr, .015, z - cos(w) * .08 * gr]], .016 * gr, f, { seg: 1, rad: 5 }); };
  function huhn() {
    const b = bau();
    b.dazu(tier((x, y, z) => {
      let d = F.ei(x, y, z, 0, .33, .03, .2, .19, .25); d = F.weich(d, F.ei(x, y, z, 0, .57, -.15, .115, .12, .115), .13);
      return F.weich(d, F.stab(x, y, z, [0, .4, .2], [0, .58, .31], .09, .035), .1);
    }, [-.27, .08, -.32], [.27, .74, .4], .037, (x, y, z) => { let f = mische("#d9b8e0", "#fffaf0", weichstufe(.12, .45, y)); return mische(f, "#e8743a", weichstufe(.14, .3, z + (y - .4) * .3)); }), undefined, { glut: .1 });
    for (const s of [-1, 1]) b.dazu(kugel(14, 10), (x, y, z) => mische("#fff3df", "#f0a050", weichstufe(.02, .2, z)), { x: s * .175, y: .35, z: .06, s: [.055, .11, .16], rx: .25, rz: s * .15, glut: .06 });
    [[-.2, .69, .05], [-.14, .71, .055], [-.08, .68, .045]].forEach(([z, y, r]) => b.dazu(kugel(10, 8), "#ff3d3d", { y, z, s: [.026, r, r * .85], glut: .2 }));
    for (const s of [-1, 1]) b.dazu(kugel(8, 6), "#ff3d3d", { x: s * .025, y: .47, z: -.25, s: [.022, .04, .022], glut: .15 });
    b.dazu(new T.ConeGeometry(.045, .12, 10), ["#f08a10", "#ffc22e"], { y: .555, z: -.3, rx: -PI / 2, glut: .15 });
    auge(b, .062, .6, -.235, .022);
    for (const s of [-1, 1]) bein(b, s * .075, .02, .2, "#f7a01c");
    return b.schatten(.22, .4).fertig();
  }
  function ente() {
    const b = bau();
    b.dazu(tier((x, y, z) => {
      let d = F.ei(x, y, z, 0, .19, .02, .175, .15, .25); d = F.weich(d, F.ei(x, y, z, 0, .42, -.16, .12, .115, .12), .12);
      return F.weich(d, F.stab(x, y, z, [0, .24, .2], [0, .34, .3], .06, .025), .08);
    }, [-.24, .02, -.32], [.24, .56, .38], .036, (x, y) => mische("#f08a1c", "#ffe14a", weichstufe(.04, .3, y))), undefined, { glut: .16 });
    for (const s of [-1, 1]) b.dazu(kugel(12, 8), ["#f39a20", "#fff08a"], { x: s * .155, y: .23, z: .05, s: [.045, .085, .15], rx: .3, glut: .12 });
    b.dazu(kugel(12, 8), ["#e85a1c", "#ff8f2e"], { y: .39, z: -.3, s: [.07, .024, .085], glut: .15 });
    auge(b, .062, .46, -.245, .024);
    return b.schatten(.16, .4).fertig();
  }
  function gans() {
    const b = bau();
    b.dazu(tier((x, y, z) => {
      let d = F.ei(x, y, z, 0, .38, .06, .25, .23, .36); d = F.weich(d, F.stab(x, y, z, [0, .46, -.16], [0, .84, -.27], .095, .06), .14);
      d = F.weich(d, F.ei(x, y, z, 0, .89, -.31, .095, .095, .12), .07); return F.weich(d, F.stab(x, y, z, [0, .44, .3], [0, .56, .48], .1, .03), .1);
    }, [-.31, .1, -.48], [.31, 1.02, .58], .043, (x, y, z) => mische("#a9a2de", "#fffdf6", weichstufe(.15, .5, y))), undefined, { glut: .12 });
    for (const s of [-1, 1]) { b.dazu(kugel(14, 10), (x, y, z) => mische("#fbf6ff", "#8f9ad8", weichstufe(0, .36, z)), { x: s * .215, y: .42, z: .12, s: [.07, .15, .28], rx: .15, glut: .08 }); }
    b.dazu(new T.TorusGeometry(.082, .036, 8, 18), "#ff4a4f", { y: .66, z: -.215, rx: PI / 2 - .3, s: [1, 1, 1.3], glut: .2 });
    strich(b, [[.05, .65, -.29], [.09, .54, -.32], [.08, .45, -.31]], .034, "#ff4a4f", { seg: 5, rad: 6, glut: .2 });
    b.dazu(new T.ConeGeometry(.052, .16, 10), ["#f0720c", "#ffae2a"], { y: .87, z: -.47, rx: -PI / 2, s: [1, 1, .8], glut: .2 });
    auge(b, .07, .925, -.375, .021);
    for (const s of [-1, 1]) bein(b, s * .1, .05, .22, "#ff8f1f", 1.4);
    return b.schatten(.3, .4).fertig();
  }
  function krabbe() {
    const b = bau(), rot = (y) => mische("#c41f5c", "#ff6a3c", weichstufe(.1, .4, y));
    b.dazu(tier((x, y, z) => {
      let d = F.ei(x, y, z, 0, .26, 0, .31, .16, .23);
      for (const s of [-1, 1]) { d = F.weich(d, F.stab(x, y, z, [s * .2, .27, -.12], [s * .27, .31, -.33], .05, .045), .05); }
      return d;
    }, [-.4, .06, -.44], [.4, .5, .28], .038, (x, y, z) => mische(rot(y), "#ffd0a0", weichstufe(.16, .09, y))), undefined, { glanz: .5, glut: .16 });
    for (const s of [-1, 1]) {
      b.dazu(kugel(14, 10), (x, y) => rot(y + .06), { x: s * .28, y: .32, z: -.42, s: [.115, .085, .13], glanz: .5, glut: .18 });
      for (const q of [-1, 1]) b.dazu(new T.ConeGeometry(.045, .16, 8), ["#ff7a48", "#ffe0b0"], { x: s * .28 + q * .055, y: .33, z: -.555, rx: -PI / 2, rz: 0, ry: q * .25, glanz: .5, glut: .18 });
      for (let i = 0; i < 3; i++) { const z = -.09 + i * .11; strich(b, [[s * .22, .24, z], [s * .4, .27, z + .02], [s * .47, .02, z + .05]], (t) => .034 - .016 * t, "#e8354e", { seg: 7, rad: 6, glut: .14 }); }
      strich(b, [[s * .08, .36, -.12], [s * .095, .5, -.14]], .022, "#ff6a3c", { seg: 2, rad: 6, enden: false });
      b.dazu(kugel(12, 10), "#fffaf0", { x: s * .095, y: .53, z: -.145, s: .062, glanz: .8, glut: .2 }); b.dazu(kugel(8, 6), "#1c1228", { x: s * .095, y: .535, z: -.195, s: .034, glanz: 1 });
    }
    for (const [x, z] of [[-.12, .04], [.1, .09], [.02, -.04]]) b.dazu(kugel(8, 5), "#ffc27a", { x, y: .412 - abs(x) * .08, z, s: [.035, .014, .035], glut: .1 });
    return b.schatten(.16, .4).fertig();
  }

  // ---------- Laubhaufen über die ganze Breite ----------
  function laub(breite, nr) {
    const b = bau(), z = folge(nr * 53 + 5), F2 = ["#ff5a2a", "#ffb01f", "#e02a4a", "#ffd84a", "#c22a6a", "#ff8a1f"], nx = 34, nz = 10, pos = [], idx = [], hx = breite / 2 - .1, hz = .52;
    const H2 = (x, q) => (.27 + .09 * sin(x * 2.4 + nr) + .05 * sin(x * 5.3 + nr * 2)) * pow(max(0, 1 - q * q), .8) * pow(max(0, 1 - pow(abs(x) / (hx + .06), 6)), .6);
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = (i / nx * 2 - 1) * hx, q = j / nz * 2 - 1; pos.push(x, H2(x, q) - .01, q * hz * (.9 + .12 * sin(x * 3 + nr))); }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = i * (nz + 1) + j; idx.push(a, a + 1, a + nz + 1, a + 1, a + nz + 2, a + nz + 1); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    b.dazu(g, (x, y, q) => mische("#5a1850", "#d8402c", klemme(y * 2.6 + .12 * sin(x * 9 + q * 7))));
    for (let i = 0; i < 170; i++) {
      const x = (z() * 2 - 1) * hx * .98, q = z() * 2.1 - 1.05, y = H2(x, min(1, max(-1, q)) * .97), auf = klemme(y * 3.2 + .2);
      b.dazu(blatt, mische("#6a1a55", F2[Math.floor(z() * 6)], .45 + .55 * auf), { x, y: y + .01, z: q * hz, s: [.23 + z() * .13, .3, .3], ry: z() * 6.28, rx: (z() - .5) * .9, rz: (z() - .3) * .8, glut: .06 * auf, ordnung: "YXZ" });
    }
    return b.fertig();
  }

  // ---------- Laternenkette ----------
  const PAPIER = [["#ff6a3a", "#ffd76a"], ["#ff4f86", "#ffc0a0"], ["#ffb01f", "#fff0a0"], ["#36c6a0", "#e8ffb0"], ["#b06cff", "#ffc4f0"], ["#ff5a4a", "#ffe08a"]];
  const seilY = (x, breite) => 1.62 + .10 * pow(x / (breite / 2), 2) - .02;
  function laternen(breite) {
    const b = bau();
    for (const s of [-1, 1]) { strich(b, [[s * breite / 2, .02, 0], [s * breite / 2 + s * .02, .9, 0], [s * breite / 2, 1.86, 0]], (t) => .1 - .035 * t, ["#6a3a5a", "#e09a5a"], { seg: 6, rad: 10 }); b.dazu(kugel(14, 10), ["#ff9a2a", "#fff0a0"], { x: s * breite / 2, y: 1.93, s: .11, glut: .7 }); }
    const pk = []; for (let i = 0; i <= 8; i++) { const x = (i / 8 - .5) * breite; pk.push([x, seilY(x, breite) + .02, 0]); } strich(b, pk, .022, "#ffe2a8", { seg: 16, rad: 5, enden: false, glut: .25 });
    PAPIER.forEach(([f, h], i) => {
      const x = -breite / 2 + .5 + i * (breite - 1) / 5, y = seilY(x, breite) - .26, pendel = (px, py) => (y + .26 - py) * .3, o = { x, pendel, phase: i };
      const form = einmal("laterne", () => { const p = []; for (let j = 0; j <= 9; j++) { const w = j / 9 * PI, r = pow(sin(w), .62); p.push([.19 * r * (1 + .035 * cos(j * PI)) + .002, -cos(w) * .2]); } return dreh(p, 14); });
      b.dazu(form, (px, py) => mische(f, h, 1 - klemme(abs(py - y + .03) / .17) * .95), { ...o, y, glut: 1.15 });
      for (const [q, r] of [[.2, .07], [-.2, .06]]) b.dazu(rund(1, 1, 1, .3), "#5a2a5a", { ...o, y: y + q, s: [r * 2, .035, r * 2] });
      strich(b, [[x, y + .27, 0], [x, y + .21, 0]], .012, "#ffe2a8", { seg: 1, rad: 4, enden: false });
      strich(b, [[x, y - .2, 0], [x, y - .31, 0]], (t) => .012 + .018 * t, h, { seg: 2, rad: 5, pendel, phase: i, glut: .6 });
    });
    b.schatten(.4, .5);
    if (weihnachten) for (const s of [-1, 1]) b.dazu(kugel(12, 6), "#ffffff", { x: s * breite / 2, y: 2.03, s: [.1, .045, .1] });
    return b.fertig();
  }

  // ---------- Liane ----------
  function liane(breite) {
    const b = bau(), z = folge(19), stamm = (x, y, zz, nx, ny, nz) => { const w = Math.atan2(nz, nx), r = pow(abs(sin(w * 4 + sin(y * 2.3) * .7)), 1.5); return mische(mische("#43234a", "#7a4238", klemme(y / 2)), "#d08a4c", r * .55 + .1); };
    for (const s of [-1, 1]) {
      const x = s * breite / 2;
      const g = dreh([[.5, 0], [.36, .12], [.28, .4], [.24, 1], [.23, 1.8], [.26, 2.4], [.2, 2.62], [0, 2.7]], 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const w = Math.atan2(p.getZ(i), p.getX(i)), q = 1 + .10 * sin(w * 4) * (1.4 - p.getY(i) / 2.7) + .03 * sin(p.getY(i) * 5 + w); p.setXYZ(i, p.getX(i) * q, p.getY(i), p.getZ(i) * q); } g.computeVertexNormals();
      b.dazu(g, stamm, { x });
      for (let i = 0; i < 7; i++) b.dazu(blatt, ["#1f7a4a", "#8fdc4a"], { x: x - s * .05, y: 2.45 + z() * .15, z: 0, s: .75 + z() * .3, ry: i / 7 * 6.28, rz: .35 - z() * .5 });
    }
    const y = (x) => { const t = min(1, abs(x) / (breite / 2)); return 1.43 + .77 * pow(t, 2.4); }, n = 28;
    for (const k of [0, PI]) { const pk = []; for (let i = 0; i <= n; i++) { const x = (i / n - .5) * breite, w = i * .9 + k; pk.push([x, y(x) + sin(w) * .045, cos(w) * .045]); } strich(b, pk, .052, (x, yy, zz, nx, ny) => mische("#2c7a3e", "#c6ec52", klemme(ny * .5 + .5)), { seg: 56, rad: 7, glut: .12 }); }
    for (let i = 0; i < 24; i++) { const x = (z() - .5) * breite * .94; b.dazu(blatt, mische("#2f9a48", "#c8f060", z()), { x, y: y(x), z: (z() - .5) * .1, s: .2 + z() * .12, ry: z() * 6.28, rz: -.2 - z() * .7, glut: .08, pendel: () => .025, phase: z() * 6 }); }
    // leuchtende Blüten zeigen, wo die Liane hängt
    const bluete = einmal("bluete", () => kissen((w) => .14 * (.62 + .38 * abs(cos(w * 2.5))), .03, 40, 3)), BF = ["#ff4f8a", "#ffb01f", "#ff6a4a", "#ff4f8a", "#ffb01f", "#ff6a4a", "#ff4f8a"];
    BF.forEach((f, i) => { const x = (i / 6 - .5) * breite * .84 + (z() - .5) * .2; b.dazu(bluete, (px, py) => mische(f, "#fff0d0", klemme(1 - hypot(px - x, py - y(x) + .02) * 9)), { x, y: y(x) - .02, z: .1, s: 1.05, rx: -.2, glut: .4, pendel: () => .025, phase: i }); b.dazu(kugel(8, 6), "#ffe84a", { x, y: y(x) - .02, z: .135, s: .034, glut: .6, pendel: () => .025, phase: i }); });
    for (const s of [-1, 1]) { const x = s * (breite / 2 - .5); strich(b, [[x, y(x), .02], [x + .04, y(x) - .35, .06], [x - .02, y(x) - .7, .02]], .028, ["#2c7a3e", "#a8dc4a"], { seg: 8, rad: 5, pendel: (px, py) => (y(x) - py) * .12, phase: s }); }
    return b.schatten(.8, .5).fertig();
  }

  // ---------- Quallen ----------
  function quallen(breite) {
    const b = bau(), QF = [["#ff4fa0", "#ffd0ec"], ["#b04fff", "#ffc4ff"], ["#ff5a7a", "#ffe0c0"]];
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * breite / 3, z = [.1, -.08, .05][i], ph = i * 2, [f, h] = QF[i], o = { x, az: x, phase: ph };
      const schirm = einmal("schirm", () => { const g = dreh([[0, .34], [.12, .33], [.25, .27], [.35, .16], [.41, .03], [.42, -.04], [.38, -.06], [.33, -.01], [.2, .1], [0, .15]], 28), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const w = Math.atan2(p.getZ(k), p.getX(k)), u = weichstufe(.1, -.05, p.getY(k)); p.setXYZ(k, p.getX(k) * (1 + .05 * u * cos(w * 9)), p.getY(k) - .025 * u * cos(w * 9), p.getZ(k) * (1 + .05 * u * cos(w * 9))); } g.computeVertexNormals(); return g; });
      b.dazu(schirm, (px, y, pz) => { const w = Math.atan2(pz - z, px - x), t = weichstufe(1.7, 2.1, y); return mische(mische(h, f, t), h, pow(.5 + .5 * cos(w * 9), 5) * .55); }, { ...o, y: 1.76, z });
      for (let k = 0; k < 7; k++) { const w = k / 7 * 6.28, r = .25, px = x + cos(w) * r, pz = z + sin(w) * r; strich(b, [[px, 1.74, pz], [px + .02, 1.62, pz], [px, 1.46, pz]], (t) => .026 - .016 * t, h, { seg: 5, rad: 5, az: x, phase: ph, glanz: 1, glut: .5 }); }
      for (const s of [-1, 1]) for (const q of [-1, 1]) { b.dazu(kugel(10, 8), "#241034", { x: x + s * .13, y: 1.9, z: z + q * .345, s: [.042, .052, .03], az: x, phase: ph, glut: 1 }); b.dazu(kugel(6, 5), "#ffffff", { x: x + s * .13 + .012, y: 1.92, z: z + q * .372, s: .015, az: x, phase: ph, glut: 1 }); }
    }
    return b.fertig();
  }

  // ================= Hindernisse =================
  // Modelle aus Blender (Quelle: studio/quellen/05/strecke.py). Fehlt das Paket oder ist Weihnachten, gelten die gerechneten Formen darunter
  // strecke: Klötze, Törtchen, Booster und was in jeder Welt vorkommt. strecke2: Hindernisse der späteren Welten, kommt nach dem Menü (spaeter)
  const MO = weihnachten ? {} : { ...sofort(T, "strecke") };
  function spaeter() {
    // → kleine Bauschritte, die lauf.js nach und nach ausführt
    return vorladen("strecke2").then(() => weihnachten ? [] : [() => { Object.assign(MO, sofort(T, "strecke2")); for (const n in lager) if (/^(qualle|eis|laternen|laub|affe|banane)/.test(n)) delete lager[n]; }, ...restSchritte(5.8)]);
  }
  // Drei Quallen aus dem Paket in einem Netz (ein durchscheinender Aufruf): Mitte und Takt je Tier stehen in art.z und art.w
  function quallenModell(breite) {
    const bau = (fern) => {
      const g = new T.BufferGeometry(), teile = [0, 1, 2].map(i => { const q = MO["qualle" + i]; return fern ? q.userData.fern : q; }), n = teile.reduce((s, q) => s + q.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), A = new Float32Array(n * 4), I = []; let o = 0;
      teile.forEach((q, i) => {
        const x = (i - 1) * breite / 3, z = [.1, -.08, .05][i], a = q.attributes; P.set(a.position.array, o * 3); N.set(a.normal.array, o * 3); C.set(a.color.array, o * 3);
        for (let k = 0; k < a.position.count; k++) { P[(o + k) * 3] += x; P[(o + k) * 3 + 1] += 1.76; P[(o + k) * 3 + 2] += z; A[(o + k) * 4] = Math.min(1, a.art.getX(k)); A[(o + k) * 4 + 1] = a.art.getY(k) * weichstufe(-.02, -.3, a.position.getY(k)); A[(o + k) * 4 + 2] = x; A[(o + k) * 4 + 3] = i * 2; }
        for (const k of q.index.array) I.push(o + k); o += a.position.count;
      });
      for (const [k, d, s] of [["position", P, 3], ["normal", N, 3], ["color", C, 3], ["art", A, 4]]) g.setAttribute(k, new T.BufferAttribute(d, s)); g.setIndex(I); g.computeBoundingSphere(); g.userData.geteilt = true; return g;
    };
    const nah = bau(false), fern = bau(true); nah.userData.fern = fern; fern.userData.fern = fern; fern.userData.nah = nah; return nah;
  }
  // Affe und Banane für den Bananenwurf (auch zu Weihnachten aus dem Paket). Fehlt es, stehen runde Notformen da
  function affe() {
    const MO = sofort(T, "strecke2"); if (!MO.affeK) { const b = bau(), g = new T.Group(), arm = new T.Group(); b.dazu(kugel(14, 10), ["#5a3218", "#a8683a"], { y: .32, s: [.24, .32, .2] }); b.dazu(kugel(14, 10), ["#7a4826", "#c98a56"], { y: .82, s: .24 }); g.add(netz(b.fertig()), arm); arm.position.set(.17, .46, 0); return { gruppe: g, arm, kopf: new T.Group(), sitz: null }; }
    const g = new T.Group(), k = new T.Group(), kopf = new T.Group(), arm = new T.Group(); g.add(k); k.add(netz(MO.affeK), kopf, arm); kopf.position.set(0, .68, -.02); arm.position.set(.17, .46, 0); arm.rotation.x = -.6; kopf.add(netz(MO.affeF)); arm.add(netz(MO.affeA)); return { gruppe: g, arm, kopf, sitz: MO.stumpf ? netz(MO.stumpf) : null };
  }
  function banane() { const g = new T.Group(); g.add(netz(sofort(T, "strecke2").banane || einmal("bananeNot", () => { const b = bau(); b.dazu(kugel(12, 8), ["#d9a800", "#ffe04a"], { y: .05, s: [.18, .05, .06] }); return b.fertig(); }))); g.scale.setScalar(2.6); return g; }
  const ufer = (g, name, mass) => { if (MO[name]) { const k = netz(MO[name]); k.castShadow = false; k.scale.x = mass; g.add(k); } return g; };   // Rand um Pfütze und Eis
  const TURM = [["klotzA", "klotzB"], ["kisten"], ["fass"], ["kuerbis"], ["steinlaterne"], ["eisturm"], ["totem"], ["riff"]];   // zum Ausweichen: je Welt ein eigener Turm
  const modell = (name, mass = 1, gier = 0) => { const g = new T.Group(), k = netz(MO[name]); k.scale.x = mass; k.rotation.y = gier; g.add(k); return g; };
  const setzNetz = (name, f, m) => { const g = new T.Group(); g.add(netz(einmal(name, f), m)); return g; };
  function hindernis(typ, breite, zone = 0) {
    const nr = Math.floor(Math.random() * 6);
    if (typ === "kloetze") {
      const n = wahl(TURM[zone] || TURM[0]);
      if (MO[n]) {
        const g = modell(n, 1, (Math.random() - .5) * .5);
        if (n === "steinlaterne") { const s = new T.Mesh(einmal("steinlicht", () => scheinForm([[0, 1.0, .3, .95, "#ff9a3a"]])), schein); s.renderOrder = 3; g.add(s); }
        return g;
      }
    }
    if (typ === "ball" && MO.ball) return modell("ball", 1, Math.random() * 6);
    if (typ === "balken" && MO.balken) return modell("balken", breite / 5.5);
    if (typ === "stange" && MO.stange) return modell("stange", breite / 5.6);
    if (typ === "kloetze") return setzNetz("kloetze" + nr, () => weihnachten ? geschenke(nr + 1) : kloetze(nr + 1));
    if (typ === "ball") {
      if (weihnachten) { const f = wahl(["#e6283c", "#2a78e8", "#ffb41f", "#c9308c", "#22a566"]); return setzNetz("ball" + f, () => christbaumkugel(f)); }
      const g = setzNetz("ball", ball); g.children[0].rotation.y = Math.random() * 6; return g;
    }
    if (typ === "balken") return setzNetz("balken" + breite.toFixed(2), () => balken(breite));
    if (typ === "stange") return setzNetz("stange" + breite.toFixed(2), () => stange(breite));
    if (typ === "pfuetze") { const g = setzNetz("pfuetze" + breite.toFixed(2), () => flaeche(breite / 2 - .06, .98), matPfuetze); g.children[0].position.y = .05; g.children[0].renderOrder = 2; return ufer(g, "pfuetze", (breite / 2 - .06) / 2.78); }
    return new T.Group();
  }
  function weltHindernis(typ, breite) {
    if (typ === "heuballen" || typ === "schneeball") {
      const g = new T.Group(), r = typ === "heuballen" ? .7 : .5, rolle = new T.Group(); rolle.position.y = r;
      rolle.add(netz(MO[typ] || einmal(typ, typ === "heuballen" ? heuballen : schneeball))); g.add(rolle); g.userData.rolle = rolle; g.userData.radius = r; return g;
    }
    if (typ === "huhn" || typ === "gans" || typ === "krabbe") {
      const g = new T.Group(), k = new T.Group(); k.add(netz(MO[typ] || einmal(typ, { huhn, gans, krabbe }[typ]))); if (typ === "krabbe") k.scale.setScalar(1.15);
      g.add(k); g.userData.huepf = k; return g;
    }
    if (typ === "enten") {                                 // Mama Ente mit zwei Küken hintereinander
      const g = new T.Group(); g.userData.huepf = [];
      for (const [z, f] of [[0, 1.02], [.55, .66], [1, .62]]) { const k = new T.Group(); k.position.z = z; k.add(netz(MO.ente || einmal("ente", ente))); k.scale.setScalar(f); g.add(k); g.userData.huepf.push(k); }
      return g;
    }
    if (typ === "laub" && MO.laub) return modell("laub", breite / 5.8, 0);
    if (typ === "laub") { const nr = Math.floor(Math.random() * 3); return setzNetz(`laub${nr},${breite.toFixed(2)}`, () => laub(breite, nr + 1)); }
    if (typ === "laternen") {
      const g = MO.laternen ? modell("laternen", breite / 5.6) : setzNetz("laternen" + breite.toFixed(2), () => laternen(breite));
      const s = new T.Mesh(einmal("laternenschein" + breite.toFixed(2), () => scheinForm(PAPIER.map(([f], i) => { const x = -breite / 2 + .5 + i * (breite - 1) / 5; return [x, seilY(x, breite) - .26, 0, .62, f]; }))), schein); s.renderOrder = 3; g.add(s); return g;
    }
    if (typ === "liane" && MO.liane) return modell("liane", breite / 5.6);
    if (typ === "liane") return setzNetz("liane" + breite.toFixed(2), () => liane(breite));
    if (typ === "eis") { const g = setzNetz("eis" + breite.toFixed(2), () => flaeche(breite / 2, 1.5), matEis); g.children[0].position.y = .06; g.children[0].renderOrder = 2; return ufer(g, "eis", breite / 2 / 2.84); }
    if (typ === "qualle") {
      const g = setzNetz("qualle" + breite.toFixed(2), () => MO.qualle0 ? quallenModell(breite) : quallen(breite), matQualle);
      const s = new T.Mesh(einmal("quallenschein" + breite.toFixed(2), () => scheinForm([0, 1, 2].map(i => [(i - 1) * breite / 3, 1.85, 0, .85, ["#ff5fb0", "#b86aff", "#ff7a8a"][i]]))), schein); s.renderOrder = 3; g.add(s); return g;
    }
    return new T.Group();
  }

  // ================= Törtchen: ein gemeinsamer Vorrat für alle Wegabschnitte =================
  // zwei Stufen: nah (rund 400 Dreiecke, wirft Schatten) und fern (rund 100, ohne Schatten)
  function toertchenForm(fern) {
    const b = bau();
    const schale = dreh(fern ? [[.15, -.075], [.225, .06], [.17, .07]] : [[.0, -.075], [.155, -.07], [.225, .055], [.17, .075]], fern ? 9 : 24), p = schale.attributes.position;
    if (!fern) { for (let i = 0; i < p.count; i++) { const w = Math.atan2(p.getZ(i), p.getX(i)), r = hypot(p.getX(i), p.getZ(i)), q = 1 + (r > .15 ? .06 : 0) * cos(w * 8); p.setXYZ(i, p.getX(i) * q, p.getY(i), p.getZ(i) * q); } schale.computeVertexNormals(); }
    b.dazu(schale, ["#d9822e", "#ffd98a"], { glut: .28 });
    b.dazu(dreh(fern ? [[.2, .06], [.15, .18], [0, .315]] : [[.19, .055], [.205, .1], [.15, .15], [.15, .19], [.1, .235], [.09, .265], [0, .315]], fern ? 9 : 13), (x, y) => mische("#ff5f9a", "#ffe9f2", klemme((y - .06) * 3.6 + (fern ? 0 : .14 * sin(y * 75)))), { glut: .34 });
    b.dazu(fern ? kugel(5, 4) : kugel(8, 6), ["#d3123a", "#ff5a55"], { y: .345, s: .062, glanz: 1, glut: .3 });
    const g = b.fertig(); g.translate(0, -.14, 0); g.scale(1.62, 1.62, 1.62); g.computeBoundingSphere(); return g;
  }
  function plaetzchenForm(fern) {                          // Sternplätzchen: kräftiges Gold mit dunklem Beerenrand, damit es auf hellem Pflaster auffällt
    const b = bau(), n = fern ? 10 : 20, r = fern ? 1 : 2;
    b.dazu(kissen(sternUmriss(.43, 5, .38), .06, n, r), "#6e0f3c", { y: .05, glut: .12 });
    b.dazu(kissen(sternUmriss(.345, 5, .40), .115, n, r), (x, y) => mische("#ffd21f", "#ff9100", klemme(hypot(x, y - .05) * 3 - .1)), { y: .05, glanz: .5, glut: .38 });
    if (!fern) { const PF = ["#e8203a", "#0f9a6c", "#7a35e8", "#1f86f0", "#f0408a"], perle = new T.OctahedronGeometry(1);
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const w = i / 5 * PI * 2; b.dazu(perle, PF[i], { x: sin(w) * .13, y: .05 + cos(w) * .13, z: s * .1, s: .032, glanz: .8, glut: .3 }); } }
    return b.fertig();
  }
  const VORRAT = 120, WEIT = 42, NAH = 7, sammel = [];
  const vForm = weihnachten ? plaetzchenForm : toertchenForm;
  const vNetz = new T.InstancedMesh(MO.toertchen || vForm(false), farbe, VORRAT), vFern = new T.InstancedMesh(MO.toertchenFern || fernForm(vForm(true), .02, 1), farbe, VORRAT), vSchein = new T.InstancedMesh(scheinForm([[0, .05, 0, .66, "#b8300c"]]), schein, VORRAT);
  const vSchatten = new T.InstancedMesh(schattenForm(MO.toertchenFern || vForm(true), .04), matSchatten, VORRAT); vSchatten.instanceMatrix = vNetz.instanceMatrix; vSchatten.castShadow = true; vSchatten.layers.set(1); vSchein.renderOrder = 3;   // Schatten nur von den nahen, mit der groben Form
  for (const k of [vNetz, vFern, vSchein, vSchatten]) { k.frustumCulled = false; k.count = 0; k.instanceMatrix.setUsage(T.DynamicDrawUsage); k.name = "toertchen-vorrat"; }
  function toertchen() { const o = new T.Object3D(); o.userData.neu = true; sammel.push(o); return o; }   // Platzhalter: lauf.js bewegt ihn, gezeichnet wird der Vorrat
  let szene = null;
  function verbinden(s) { szene = s; s.add(vNetz, vFern, vSchein, vSchatten); }
  // je Bild: sichtbare Platzhalter in den Vorrat schreiben, entfernte vergessen
  function schritt() {
    if (!szene) return;
    let n = 0, w = 0, nah = 0, fern = 0;
    for (let i = 0; i < sammel.length; i++) {
      const o = sammel[i]; let p = o, da = o.visible;
      while (p.parent) { p = p.parent; if (!p.visible) da = false; }
      if (p !== szene) { if (o.userData.neu) { sammel[w++] = o; } continue; }   // noch nicht eingesetzt: behalten, sonst entfernt: vergessen
      o.userData.neu = false; sammel[w++] = o;
      if (!da || n >= VORRAT) continue;
      o.updateWorldMatrix(true, false); const e = o.matrixWorld.elements;
      const weg = mitte ? hypot(e[12] - mitte.x, e[14] - mitte.z) : 0; if (weg > WEIT || (mitte && e[14] > mitte.z + 9)) continue;
      if (weg < NAH) vNetz.setMatrixAt(nah++, o.matrixWorld); else vFern.setMatrixAt(fern++, o.matrixWorld);
      vSchein.setMatrixAt(n, o.matrixWorld); n++;
    }
    sammel.length = w;
    for (const [k, m] of [[vNetz, nah], [vFern, fern], [vSchein, n]]) { k.count = m; k.instanceMatrix.needsUpdate = m > 0; }
    vSchatten.count = nah;
  }
  let mitte = null;
  const folgen = (x, z) => { (mitte || (mitte = { x: 0, z: 0 })).x = x; mitte.z = z; };

  // kleiner Stern (Sternchen nach dem Stolpern)
  const stern = () => netz(einmal("stern", () => { const b = bau(); b.dazu(kissen(sternUmriss(.32), .1, 30, 4), (x, y) => mische("#fff2a0", "#ffa51f", klemme(hypot(x, y) * 3.2)), { glanz: .6, glut: .7 }); return b.fertig(); }));

  // ================= Booster =================
  const BF = { schild: ["#1f7cf0", "#6ad0ff"], schubs: ["#f0305e", "#ff9aa8"], magnet: ["#f0402a", "#ffa45a"], doppelt: ["#7a35e8", "#d08cff"], frost: ["#149fd8", "#9af0ff"] };
  const WEISS = "#fffaf0", ZEICHNER = {
    schild: (b, o) => b.dazu(einmal("bSchild", () => kissen((w) => { const c = cos(w), s = abs(sin(w)); return c > 0 ? min(.2 / max(c, .01), .19 / max(s, .01)) * .94 : .19 / max(s + .62 * -c, .01) * .94; }, .055, 44, 4)), WEISS, o),
    magnet: (b, o) => { strich(b, [[-.115, -.15, 0], [-.115, .02, 0], [-.075, .115, 0], [0, .15, 0], [.075, .115, 0], [.115, .02, 0], [.115, -.15, 0]], .05, WEISS, { ...o, seg: 22 }); for (const s of [-1, 1]) b.dazu(rund(.115, .075, .115, .025), "#8a93b8", { ...o, in: o.in, x: s * .115, y: -.165, z: (o.z || 0) }); },
    doppelt: (b, o) => {
      strich(b, [[-.2, .06, 0], [-.07, -.08, 0]], .031, WEISS, { ...o, seg: 2 }); strich(b, [[-.07, .06, 0], [-.2, -.08, 0]], .031, WEISS, { ...o, seg: 2 });
      strich(b, [[.02, .08, 0], [.055, .15, 0], [.13, .15, 0], [.165, .08, 0], [.12, 0, 0], [.03, -.12, 0]], .034, WEISS, { ...o, seg: 20 }); strich(b, [[.03, -.13, 0], [.18, -.13, 0]], .034, WEISS, { ...o, seg: 2 });
    },
    schubs: (b, o) => { b.dazu(einmal("bStoss", () => kissen(sternUmriss(.27, 8, .36), .05, 64, 3)), WEISS, o); const v = { ...o, z: (o.z || 0) + .045 }; strich(b, [[0, .12, 0], [0, -.015, 0]], (t) => .038 - .012 * t, "#f0305e", { ...v, seg: 3 }); b.dazu(kugel(10, 8), "#f0305e", { ...v, y: -.095, s: .036 }); },
    frost: (b, o) => { for (let i = 0; i < 3; i++) { const w = i * PI / 3, c = cos(w), s = sin(w); strich(b, [[-c * .22, -s * .22, 0], [c * .22, s * .22, 0]], .024, WEISS, { ...o, seg: 2 }); for (const r of [0, PI]) for (const q of [-.75, .75]) strich(b, [[cos(w + r) * .13, sin(w + r) * .13, 0], [cos(w + r) * .13 + cos(w + r + q) * .075, sin(w + r) * .13 + sin(w + r + q) * .075, 0]], .018, WEISS, { ...o, seg: 1 }); } },
  };
  function boosterForm(typ) {
    const b = bau(), [f, h] = BF[typ] || BF.schild;
    b.dazu(einmal("bLinse", () => kissen(() => .375, .085, 40, 5)), (x, y) => mische(h, f, klemme(hypot(x, y - .1) * 2.9)), { glanz: 1, glut: .3 });
    b.dazu(einmal("bRing", () => new T.TorusGeometry(.375, .042, 10, 40)), ["#f59a1c", "#fff0a8"], { glanz: 1, glut: .3 });
    for (const s of [0, PI]) { const m = new T.Matrix4().makeRotationY(s).multiply(new T.Matrix4().makeTranslation(0, 0, .075)); ZEICHNER[typ in ZEICHNER ? typ : "schild"](b, { in: m, glut: .55, glanz: .4 }); }
    return b.fertig();
  }
  function booster(typ) {
    const g = new T.Group(), innen = new T.Group(); g.add(innen); innen.add(netz(MO["booster_" + typ] || einmal("booster" + typ, () => boosterForm(typ))));
    const s = new T.Mesh(einmal("boosterschein" + typ, () => scheinForm([[0, 0, 0, .95, (BF[typ] || BF.schild)[1]]])), schein); s.renderOrder = 3; g.add(s);
    g.userData.innen = innen; return g;
  }
  function blase() { const k = new T.Mesh(new T.SphereGeometry(1.35, 40, 26), matBlase); k.position.y = 1.15; k.visible = false; k.renderOrder = 5; return k; }

  // ================= Schilder und Pfeile =================
  // Pfeil als Umriss: Schaft und Spitze in einem Zug, dreieckig gefüllt und gewölbt
  function pfeilSchildForm(d) {
    const b = bau(), holz = (x, y) => mische("#7a3f4a", "#e6a062", weichstufe(0, 3, y) * .7 + .15 + .15 * sin(y * 9 + x));
    for (const x of [-1.42, 1.42]) strich(b, [[x, .02, .05], [x * 1.005, 1.6, .05], [x, 3.62, .05]], (t) => .085 - .015 * t, holz, { seg: 8, rad: 9 });
    b.dazu(rund(3.06, 1.5, .16, .078), (x, y) => mische("#ff8a1c", "#ffd23a", klemme((y - 2.1) / 1.4 + .05 * sin(x * 3 + y * 5))), { y: 2.85, z: .1, glut: .34, glanz: .2 });
    b.dazu(rund(2.78, 1.24, .05, .024), (x, y) => mische("#ffc62e", "#fff0a0", klemme((y - 2.2) / 1.2)), { y: 2.85, z: .175, glut: .42 });
    const f = (x, y) => mische("#4a1f8a", "#7a2fa8", klemme((y - 2.4) / .9));
    b.dazu(rund(1.42, .34, .1, .048), f, { x: -d * .42, y: 2.85, z: .21, glut: .1, glanz: .3 });
    b.dazu(einmal("spitze", () => { const s = new T.Shape(); s.moveTo(-.28, -.4); s.lineTo(.5, 0); s.lineTo(-.28, .4); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelThickness: .04, bevelSize: .07, bevelSegments: 4 }); g.translate(0, 0, .0); return g; }), f, { x: d * .5, y: 2.85, z: .18, s: [d, 1, 1], glut: .1, glanz: .3 });
    for (const x of [-1.3, 1.3]) for (const y of [2.32, 3.38]) b.dazu(kugel(10, 6), "#fff6d8", { x, y, z: .2, s: [.05, .05, .035], glanz: .7, glut: .3 });
    if (weihnachten) haube(b, 3, 3.61, .15, { z: .1 });
    return b.fertig();
  }
  const pfeilSchild = (dreh) => setzNetz("pfeilSchild" + dreh, () => pfeilSchildForm(dreh));
  function bodenPfeilForm(d) {                             // geradeaus, dann zur Abbiege-Seite gebogen, Spitze am Ende
    const pos = [], uv = [], idx = [], k = new T.CatmullRomCurve3([[-.42, 0, 1.05], [-.42, 0, .45], [-.40, 0, .02], [-.20, 0, -.30], [.14, 0, -.40], [.42, 0, -.41]].map(p => new T.Vector3(...p))), n = 26;
    const p = new T.Vector3(), t = new T.Vector3(), quer = (u, l, br) => { k.getPointAt(min(u, 1), p); k.getTangentAt(min(u, 1), t); for (let j = 0; j <= 4; j++) { const q = j / 2 - 1; pos.push((p.x - t.z * q * br) * d, 0, (p.z + t.x * q * br) * 1.3); uv.push(l, q * .97); } };
    for (let i = 0; i <= n; i++) quer(i / n, i / n * .72, .25 + .012 * sin(i * .9));
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; idx.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); }
    // Spitze: Dreieck mit leicht geschwungenen Kanten, eigenes Band
    const s = pos.length / 3, m = 8;
    for (let i = 0; i <= m; i++) { const u = i / m, br = .74 * pow(1 - u, .86) + .004; for (let j = 0; j <= 4; j++) { const q = j / 2 - 1; pos.push((.40 + u * .72 - .06 * abs(q) * (1 - u)) * d, .002, (-.41 + q * br) * 1.3); uv.push(.70 + u * .3, q * .9); } }
    for (let i = 0; i < m; i++) for (let j = 0; j < 4; j++) { const a = s + i * 5 + j; idx.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere(); g.userData.geteilt = true; return g;
  }
  function bodenPfeil(dreh) { const k = new T.Mesh(einmal("bodenPfeil" + dreh, () => bodenPfeilForm(dreh)), matBodenPfeil); k.position.y = .06; k.renderOrder = 2; return k; }

  // ================= Tafeln, Banner, Fahne =================
  // Bildfläche mit runden Ecken, Vorderseite +z
  const bildForm = (w, h, r) => einmal(`bild${w},${h},${r}`, () => {
    const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
    const g = new T.ShapeGeometry(s, 6), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); g.userData.geteilt = true; return g;
  });
  const rahmenFarbe = (y0, h) => (x, y) => mische("#0d5a4a", "#3fb56a", klemme((y - y0) / h));
  const pfosten = (x, y) => mische("#7a3f4a", "#e6a062", weichstufe(0, 2.6, y) * .7 + .15 + .12 * sin(y * 9 + x));
  const tafel = (rahmen, bild, m, y, z) => { const g = new T.Group(), k = new T.Mesh(bild, m); k.position.set(0, y, z); k.receiveShadow = true; g.add(netz(rahmen), k); return g; };
  const heckenTafel = (m) => tafel(einmal("heckenTafel", () => { const b = bau(); b.dazu(rund(2.46, 1.26, .12, .058), rahmenFarbe(-.6, 1.2), { z: -.04, glanz: .2 }); if (weihnachten) haube(b, 2.4, .63, .1, { z: -.03 }); return b.fertig(); }), bildForm(2.24, 1.04, .1), m, 0, .024);
  const werbeTafel = (m) => tafel(einmal("werbeTafel", () => {
    const b = bau(); for (const s of [-1, 1]) strich(b, [[s * 1.55, .02, -.06], [s * 1.5, 1.2, -.06], [s * 1.5, 2.2, -.06]], (t) => .11 - .025 * t, pfosten, { seg: 6, rad: 9 });
    b.dazu(rund(4.46, 2.36, .18, .088), rahmenFarbe(1.4, 2.4), { y: 2.6, z: -.08, glanz: .2 }); if (weihnachten) haube(b, 4.3, 3.79, .17, { z: -.08 }); return b.schatten(.5, .5).fertig();
  }), bildForm(4.14, 2.04, .16), m, 2.6, .014);
  const kleinesSchild = (m) => tafel(einmal("kleinesSchild", () => {
    const b = bau(); strich(b, [[0, .02, -.05], [.02, 1.3, -.05], [0, 2.72, -.05]], (t) => .075 - .02 * t, pfosten, { seg: 6, rad: 8 }); b.dazu(kugel(10, 8), ["#f59a1c", "#ffe27a"], { y: 2.76, z: -.05, s: .085, glanz: .6 });
    b.dazu(rund(1.96, 1.06, .1, .048), rahmenFarbe(1.65, 1.1), { y: 2.2, z: -.05, glanz: .2 }); if (weihnachten) haube(b, 1.8, 2.73, .09, { z: -.05 }); return b.schatten(.5, .5).fertig();
  }), bildForm(1.8, .9, .1), m, 2.2, .004);
  function banner(b, h, m) {                               // beidseitig lesbares, leicht durchhängendes Tuch, Mitte bei (0, 0)
    const g = new T.Group(), pos = [], uv = [], idx = [], n = 20;
    for (const s of [1, -1]) for (let j = 0; j <= 2; j++) for (let i = 0; i <= n; i++) { const u = i / n, x = (u - .5) * b * s; pos.push(x, (j / 2 - .5) * h - h * .07 * (1 - pow(u * 2 - 1, 2)) + h * .035, s * .012 + .05 * h * sin(x / b * PI * 5)); uv.push(u, j / 2); }
    for (const s of [0, 1]) for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = s * 3 * (n + 1) + j * (n + 1) + i; idx.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
    const f = new T.BufferGeometry(); f.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); f.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); f.setIndex(idx); f.computeVertexNormals();
    const k = new T.Mesh(f, m); k.castShadow = k.receiveShadow = true; g.add(k); return g;
  }
  const wehen = (m) => {                                    // Fahnentuch: Wellen laufen zum freien Ende
    m.onBeforeCompile = (sh) => { STIL.haken(sh); sh.vertexShader = "uniform float sZeit;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n { float l = position.x + .8; transformed.z += sin( l * 4.2 - sZeit * 6.0 ) * .11 * l; transformed.y += sin( l * 3.0 - sZeit * 5.0 ) * .03 * l; }"); };
    m.customProgramCacheKey = () => "stil-fahne"; return m;
  };
  const fahnenForm = einmal("fahnenTuch", () => { const g = new T.PlaneGeometry(1.6, .8, 16, 3); g.userData.geteilt = true; return g; });
  function fahne(m) {
    const g = new T.Group();
    g.add(netz(einmal("fahnenStange", () => { const b = bau(); strich(b, [[0, .02, 0], [0, 1.8, 0], [0, 3.6, 0]], (t) => .07 - .02 * t, ["#c9b4e0", "#fffaf0"], { seg: 4, rad: 10, glanz: .4 }); b.dazu(kugel(14, 10), ["#ff9a1c", "#fff0a0"], { y: 3.67, s: .11, glanz: 1, glut: .4 }); b.dazu(kugel(16, 8), ["#5a3aa8", "#8a6ae0"], { y: .02, s: [.22, .1, .22] }); return b.fertig(); })));
    const tuch = new T.Mesh(fahnenForm, m); tuch.castShadow = true; tuch.position.set(.82, 3.1, 0); g.add(tuch); g.userData.tuch = tuch; return g;
  }

  // alle Formen in der echten Wegbreite (2 × 2,9 m) beim Laden bauen, damit mitten im Lauf nichts mehr gerechnet wird
  function vorbauen(b = 5.8) {
    if (weihnachten) for (const f of ["#e6283c", "#2a78e8", "#ffb41f", "#c9308c", "#22a566"]) einmal("ball" + f, () => christbaumkugel(f)); else if (!MO.ball) einmal("ball", ball);
    if (!MO.klotzA) for (let i = 0; i < 6; i++) einmal("kloetze" + i, () => weihnachten ? geschenke(i + 1) : kloetze(i + 1));
    hindernis("balken", b - .3); hindernis("pfuetze", b); hindernis("stange", b - .2);
    for (const t in BF) booster(t);
    if (weihnachten) vorbauenRest(b); else for (const n in lager) if (lager[n].isBufferGeometry) fernForm(lager[n]);
  }
  const fernSchritt = () => { for (const n in lager) if (lager[n].isBufferGeometry && lager[n].userData.fern === undefined) { fernForm(lager[n]); return false; } };   // false: noch nicht fertig, nochmal rufen
  const restSchritte = (b) => [() => { if (!MO.laub) for (let i = 0; i < 3; i++) einmal(`laub${i},${b.toFixed(2)}`, () => laub(b, i + 1)); },
    ...["heuballen", "schneeball", "huhn", "enten", "gans", "krabbe", "eis"].map(t => () => { weltHindernis(t, b); }), ...["laternen", "liane", "qualle"].map(t => () => { weltHindernis(t, b - .2); }), fernSchritt];
  function vorbauenRest(b) { for (const s of restSchritte(b)) while (s() === false); }

  return { stufen, schattenSparen, vorbauen, spaeter, hindernis, affe, banane, weltHindernis, toertchen, stern, booster, blase, pfeilSchild, bodenPfeil, heckenTafel, werbeTafel, kleinesSchild, banner, wehen, fahne, verbinden, schritt, folgen, farbe, schein, lager };
}

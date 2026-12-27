// Gemeinsamer Grafikstil von „Fröbelinchen rennt“ (Look aus „Farbenwind“):
// tiefe Sonne im Gegenlicht, weiche Schattierung, farbige Schatten, Lichtkanten, Dunst in Himmelsfarbe.
// Greift einmal in die Shader-Bausteine von three.js ein, dadurch bekommen alle Materialien denselben Look.
let S = null;
export function stil(T) {
  if (S) return S;
  const C = T.ShaderChunk, v3 = (x, y, z) => ({ value: new T.Vector3(x, y, z) }), f = (h) => ({ value: new T.Color(h) });
  // Gemeinsame Uniforms (lineare Farben). sSonne/sHoch stehen im Blickraum der Kamera und werden je Bild gesetzt.
  const U = {
    sSonne: v3(.2, .1, -1), sHoch: v3(0, 1, 0), sKamY: { value: 3 },
    sLicht: f("#ffd9a0"),        // Farbe von Sonne, Lichthof und Lichtkante
    sHorizont: f("#ffe3c8"), sOben: f("#4f9be0"), sMitte: f("#bfe0f2"),   // Himmelsverlauf
    sSchatten: f("#7c6fc0"),     // Farbe, zu der Schatten ziehen
    sRand: { value: .8 }, sSchattenKraft: { value: .7 }, sFuell: { value: .3 }, sHof: { value: .5 }, sNacht: { value: 0 }, sZeit: { value: 0 },
    sBodenDunst: { value: .25 }, // zusätzlicher Dunst dicht über dem Boden in der Ferne
    // Endabstufung (setzt lauf-effekte.js je Welt): Farbton, Sättigung, Helligkeit; wirkt auch ohne Nachbearbeitung
    sAusgabe: { value: 0 },      // 0 bisheriger Weg, 1 neue Landschaft (rennt/): Farben gleich als Bildwerte und Dunst wie dort, 2 dasselbe ohne Nachbearbeitung
    sTon: { value: new T.Color(1, 1, 1) }, sSatt: { value: 1.16 }, sHelligkeit: { value: 1.12 },
  };
  const KOPF = `
    uniform vec3 sSonne, sHoch, sLicht, sHorizont, sOben, sMitte, sSchatten;
    uniform float sKamY, sRand, sSchattenKraft, sFuell, sHof, sNacht, sZeit, sBodenDunst;
    float sGegen( vec3 d ) { return max( dot( d, sSonne ), 0.0 ); }
    // Himmelsfarbe in Blickrichtung d (Blickraum): dieselbe Funktion für Himmel und Dunst, damit nichts abbricht
    vec3 sHimmel( vec3 d ) {
      float h = max( dot( d, sHoch ), 0.0 ), g = sGegen( d );
      vec3 c = mix( sHorizont, sMitte, 1.0 - exp( - h * 7.0 ) ); c = mix( c, sOben, 1.0 - exp( - h * 2.4 ) );
      return c + sLicht * sHof * ( .45 * pow( g, 6.0 ) + .5 * pow( g, 60.0 ) );
    }`;
  const tausch = (teil, alt, neu) => { if (!C[teil].includes(alt)) { console.error("Stil: Baustein fehlt", teil); return; } C[teil] = C[teil].split(alt).join(neu); };

  // Dunst: Blickraum-Position weiterreichen, Nebelfarbe = Himmel knapp über dem Horizont, zur Sonne hin wärmer
  C.fog_pars_vertex = "#ifdef USE_FOG\n varying vec3 vStil;\n#endif";
  C.fog_vertex = "#ifdef USE_FOG\n vStil = mvPosition.xyz;\n#endif";
  C.fog_pars_fragment = "#ifdef USE_FOG\n uniform vec3 fogColor; varying vec3 vStil; uniform float fogNear, fogFar;\n uniform vec3 uNebel, uSonne, uSun; uniform float uDichte, uAbfall, uBasis;\n#endif\n" + KOPF;
  C.colorspace_pars_fragment += "\nuniform float sAusgabe, sZusatz;\n";
  C.colorspace_fragment += `
  if ( sAusgabe > .5 && sAusgabe < 1.5 && sZusatz < .5 ) {
    vec3 sC = max( gl_FragColor.rgb, 0.0 ) * .95; sC = max( mix( vec3( dot( sC, vec3( .2126, .7152, .0722 ) ) ), sC, 1.16 ), 0.0 );
    vec3 sH = max( sC - .6, 0.0 ); sC = min( sC, vec3( .6 ) ) + .5 * ( 1.0 - exp( - sH / .5 ) );
    gl_FragColor.rgb = mix( pow( sC, vec3( .41666 ) ) * 1.055 - .055, sC * 12.92, vec3( lessThanEqual( sC, vec3( .0031308 ) ) ) );
  }`;
  C.fog_fragment = `
  #ifdef USE_FOG
  if ( sAusgabe > .5 ) {   // Dunst der neuen Landschaft, gleiche Rechnung wie nebel() in rennt/kern.js
    vec3 nR = ( vec4( vStil, 0.0 ) * viewMatrix ).xyz; float nT = max( length( nR ), 1e-3 ); vec3 nD = nR / nT;
    float nK = nD.y * uAbfall; nK = abs( nK ) < 1e-4 ? 1e-4 : nK;
    float nA = uDichte * exp( - max( cameraPosition.y - uBasis, 0.0 ) * uAbfall ) * ( 1.0 - exp( clamp( - nK * nT, -20.0, 20.0 ) ) ) / nK;
    float nF = 1.0 - exp( - min( max( nA, 0.0 ), 8.0 ) * smoothstep( -6.0, 34.0, nT ) - nT * nT * .00004 - .24 * smoothstep( 38.0, 130.0, nT ) * exp( - max( cameraPosition.y + nR.y - uBasis - 4.0, 0.0 ) * .10 ) );
    gl_FragColor.rgb = mix( gl_FragColor.rgb, mix( uNebel, uSonne, .6 * pow( max( dot( nD, uSun ), 0.0 ), 8.0 ) ), nF );
  } else {
    float sWeit = length( vStil ); vec3 sBlick = vStil / max( sWeit, 1e-4 );
    float sHoehe = sKamY + dot( vStil, sHoch );
    float sF = 1.0 - exp( - pow( max( sWeit - fogNear * .5, 0.0 ) / ( fogFar * .62 ), 1.8 ) );
    sF = max( sF, smoothstep( fogFar * .8, fogFar, sWeit ) );
    sF = clamp( sF + sBodenDunst * smoothstep( 22.0, 80.0, sWeit ) * exp( - max( sHoehe, 0.0 ) * .35 ) * ( 1.0 - sF ), 0.0, 1.0 );
    vec3 sDunst = fogColor + sLicht * sHof * .28 * pow( sGegen( sBlick ), 8.0 );
    gl_FragColor.rgb = mix( gl_FragColor.rgb, sDunst, sF );
  }
  #endif`;

  // Weiche Schattierung: Licht greift um die Rundung herum
  for (const k of ["lights_physical_pars_fragment", "lights_lambert_pars_fragment"])
    tausch(k, "float dotNL = saturate( dot( geometryNormal, directLight.direction ) );", "float dotNL = saturate( ( dot( geometryNormal, directLight.direction ) + .3 ) / 1.3 ); dotNL = mix( dotNL, dotNL * dotNL * ( 3.0 - 2.0 * dotNL ), .5 );");

  // Glanz nur auf der Lichtseite: das weiche Licht oben reicht um die Rundung herum, dort liefert der Glanz an Kanten riesige Werte (weiße Pünktchen)
  tausch("lights_physical_pars_fragment", "reflectedLight.directSpecular += irradiance * BRDF_GGX(", "reflectedLight.directSpecular += smoothstep( 0.0, .12, dot( geometryNormal, directLight.direction ) ) * irradiance * BRDF_GGX(");

  // Farbige Schatten und Lichtkante im Gegenlicht (nur beleuchtete Materialien)
  C.opaque_fragment = `
  #if defined( STANDARD ) || defined( LAMBERT )
    {
      vec3 sN = normalize( normal ), sV = normalize( vViewPosition );
      float sHell = dot( outgoingLight, vec3( .3, .59, .11 ) ), sGrund = dot( diffuseColor.rgb, vec3( .3, .59, .11 ) );
      float sDunkel = 1.0 - smoothstep( .15, .75, sHell / max( sGrund, .02 ) );
      outgoingLight = mix( outgoingLight, outgoingLight * ( .5 + sSchatten * 1.3 ) + diffuseColor.rgb * sSchatten * .16, sDunkel * sSchattenKraft * ( .55 + .45 * max( dot( sN, sHoch ), 0.0 ) ) );
      // Himmelslicht füllt die Seite auf, die im Gegenlicht zur Kamera zeigt
      outgoingLight += diffuseColor.rgb * mix( sHorizont, sLicht, .45 ) * sFuell * ( .75 + .25 * dot( sN, sHoch ) ) * ( .2 + .8 * sDunkel );
      float sKante = 1.0 - max( dot( sN, sV ), 0.0 );
      float sZu = smoothstep( - .3, .7, dot( sN, sSonne ) + dot( sN, sHoch ) * .45 ) * ( 1.0 - .88 * smoothstep( .85, 1.0, dot( sN, sHoch ) ) );   // ebener Boden bleibt satt, sonst wird der Weg in der Schräge weiß
      outgoingLight += ( sLicht * .85 + diffuseColor.rgb * sLicht ) * sRand * 2.1 * sKante * sKante * sKante * sZu;
      outgoingLight = min( max( outgoingLight, vec3( 0.0 ) ), vec3( 24.0 ) );   // Ausreißer (NaN, Glanzspitzen) nicht in den Lichthof lassen
    }
  #endif
  ` + C.opaque_fragment;

  // Eigene Tonkurve: Farben bleiben wie gemalt, nur Lichter laufen weich aus (THREE.CustomToneMapping)
  tausch("tonemapping_pars_fragment", "vec3 CustomToneMapping( vec3 color ) { return color; }",
    `uniform vec3 sTon; uniform float sSatt, sHelligkeit;
    vec3 CustomToneMapping( vec3 color ) {
      color *= toneMappingExposure * sHelligkeit * sTon;
      color = max( mix( vec3( dot( color, vec3( .2126, .7152, .0722 ) ) ), color, sSatt * 1.08 ), 0.0 );
      float m = max( color.r, max( color.g, color.b ) ); color += max( m - 1.0, 0.0 ) * .22 * ( 1.0 - min( color, 1.0 ) );   // Überstrahltes läuft ins Helle statt in grelle Einzelfarben
      vec3 h = max( color - .55, 0.0 ); return min( color, vec3( .55 ) ) + .45 * ( 1.0 - exp( - h / .45 ) );
    }`);

  // Jedes Material bekommt die gemeinsamen Uniforms. Eigene onBeforeCompile-Haken müssen zuerst S.haken(shader) aufrufen.
  const haken = function (shader) { for (const k in U) shader.uniforms[k] = U[k]; shader.uniforms.sZusatz = { value: this && ( this.blending === T.AdditiveBlending || ( this.blending === T.CustomBlending && this.blendSrc === T.OneFactor ) ) ? 1 : 0 }; };   // sZusatz: Leuchten, das addiert wird (auch Schein und Schutzblase): nicht aufhellen
  T.Material.prototype.onBeforeCompile = haken;

  const M = new T.Matrix3(), q = new T.Vector3(), welt = new T.Vector3(.35, .2, -1).normalize();
  // für lauf-effekte.js erreichbar, unabhängig von der Versionsnummer in der Import-Adresse
  T.Material.prototype.stilWerte = U;
  return S = {
    U, KOPF, haken, welt,
    // je Bild nach dem Setzen der Kamera: rechnet Sonnenrichtung (Welt, zur Sonne hin) in den Blickraum
    kamera(kam, zeit) {
      kam.updateMatrixWorld(); M.setFromMatrix4(kam.matrixWorldInverse);
      U.sSonne.value.copy(welt).applyMatrix3(M).normalize(); U.sHoch.value.copy(q.set(0, 1, 0)).applyMatrix3(M).normalize();
      U.sKamY.value = kam.position.y; U.sZeit.value = zeit;
    },
  };
}

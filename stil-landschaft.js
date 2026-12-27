// Landschaft von „Fröbelinchen rennt“ im Farbenwind-Look: Himmel mit gemalten Wolken, Bergketten, Boden, Weg,
// Hecken, Gras und Wiesenblumen. Leitfarben kommen aus der Farbregie (stil-farben.js), hier stehen nur Hecken- und Blütenfarben
// und die Form der Ferne. Zufall nur über Math.random oder eigene Folge.
// Lichtnetz auf dem Meeresgrund (p in Metern, t in Sekunden), 0 bis etwa 1. Auch für andere Oberflächen im Riff nutzbar.
const KAUSTIK = `
  float kaustik( vec2 p, float t ) {
    vec2 q = p * 1.15;
    q += vec2( sin( q.y * 1.3 + t * .8 ), cos( q.x * 1.1 - t * .7 ) ) * .75;
    q += vec2( sin( q.y * 2.1 - t * .6 ), cos( q.x * 1.9 + t * .9 ) ) * .4;
    float a = 1.0 - abs( sin( q.x * 1.5 ) ), b = 1.0 - abs( sin( q.y * 1.5 + q.x * .4 ) );
    return pow( max( a, b ), 7.0 );
  }`;

export function landschaft(T, H) {
  const { STIL, handy, geteilt, weihnachten } = H, PI = Math.PI, ZONEN = H.zonen;   // ZONEN: Funktion, die Liste steht erst später fest
  let samen = 7; const zf = () => { samen = (samen * 16807) % 2147483647; return samen / 2147483647; };
  const lin = (h) => new T.Color(h), zz = (a, b) => a + Math.random() * (b - a);

  // hecke: hell, dunkel; bluete: drei Farben am Weg; wiese: Farben der Wiesenblumen
  // form: Anteile der Bergketten [weiche Hügel, spitze Berge, Inseln, Baumwipfel]; kuppe: Schneekuppen
  const FARBEN = [
    { hecke: ["#7fc64c", "#1d6b52"], bluete: ["#ff7fa6", "#fff4ee", "#ffd24a"], form: [1, 0, 0, .15], kuppe: 0, gras: 1, wiese: ["#ff7fa6", "#ffd23f", "#ffffff", "#a884ff"] },
    { hecke: ["#a3c944", "#39763f"], bluete: ["#ff5a48", "#ffd23f", "#6a94f2"], form: [.9, 0, 0, .1], kuppe: 0, gras: 1.15, wiese: ["#ff5a48", "#ffd23f", "#6a94f2", "#ffffff"] },
    { hecke: ["#6ec798", "#1c6a76"], bluete: ["#6fa4ff", "#b79cff", "#ffffff"], form: [.2, 0, .9, 0], kuppe: 0, gras: 1.1, wiese: ["#6fa4ff", "#ffffff", "#b79cff", "#ffd86b"] },
    { hecke: ["#f39c3a", "#9a3630"], bluete: ["#ffd45a", "#ff6a3a", "#c93a4a"], form: [.45, 0, 0, .8], kuppe: 0, gras: .9, wiese: ["#ffd45a", "#ff6a3a", "#c93a4a", "#fff0d0"] },
    { hecke: ["#318086", "#1a2b60"], bluete: ["#ffcf6a", "#ff8ad0", "#7fe8ff"], form: [.75, .2, 0, .2], kuppe: 0, gras: 1, leucht: 1, wiese: ["#ffcf6a", "#ff8ad0", "#7fe8ff", "#ffffff"] },
    { hecke: ["#3f8a78", "#1b4a62"], bluete: ["#e2344a", "#ffffff", "#e2344a"], form: [0, 1.1, 0, .05], kuppe: 1, gras: .55, schnee: 1, wiese: ["#ffffff", "#bcd4ff", "#ffffff", "#ffd9e4"] },
    { hecke: ["#6fc040", "#14583e"], bluete: ["#ff5a86", "#ff9a2a", "#c86ae0"], form: [.35, .15, 0, 1], kuppe: 0, gras: 1.35, wiese: ["#ff5a86", "#ff9a2a", "#ffe14a", "#c86ae0"] },
    { hecke: ["#4fc6b4", "#1c5f80"], bluete: ["#ff7f9a", "#ffd24a", "#b48cff"], form: [.2, .25, .55, .5], kuppe: 0, gras: 1.2, wiese: ["#ff7f9a"] },
  ];

  // ---------- Masken als Texturen ----------
  const datenTex = (d, n) => { const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  // R weich, G feiner, B großflächig, A Wolkenballen
  const rausch = (() => {
    const N = 256, d = new Uint8Array(N * N * 4), k = new Float32Array(N * N);
    const kanal = (c, basis, okt, saat) => {
      k.fill(0); let amp = 1;
      for (let o = 0, f = basis; o < okt; o++, f *= 2, amp *= .5) {
        const g = new Float32Array(f * f); samen = saat + o * 131; zf(); for (let i = 0; i < g.length; i++) g[i] = zf();
        for (let y = 0; y < N; y++) {
          const v = y / N * f, y0 = v | 0, y1 = (y0 + 1) % f; let t = v - y0; t = t * t * t * (t * (t * 6 - 15) + 10);
          for (let x = 0; x < N; x++) {
            const u = x / N * f, x0 = u | 0, x1 = (x0 + 1) % f; let s = u - x0; s = s * s * s * (s * (s * 6 - 15) + 10);
            k[y * N + x] += amp * ((g[y0 * f + x0] * (1 - s) + g[y0 * f + x1] * s) * (1 - t) + (g[y1 * f + x0] * (1 - s) + g[y1 * f + x1] * s) * t);
          }
        }
      }
      let a = 1e9, b = -1e9; for (const v of k) { a = Math.min(a, v); b = Math.max(b, v); }
      for (let i = 0; i < k.length; i++) d[i * 4 + c] = (k[i] - a) / (b - a) * 255;
    };
    kanal(0, 4, 5, 11); kanal(1, 6, 5, 977); kanal(2, 3, 3, 4711); k.fill(0); samen = 99;
    for (let i = 0; i < 260; i++) {
      const r = 8 + 30 * zf() ** 2.2, cx = zf() * N, cy = zf() * N, h = .45 + r / 70;
      for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const q = 1 - ((x - cx) ** 2 + (y - cy) ** 2) / (r * r); if (q <= 0) continue;
        const j = (y & 255) * N + (x & 255); k[j] = Math.max(k[j], Math.sqrt(q) * h);
      }
    }
    for (let i = 0; i < k.length; i++) d[i * 4 + 3] = Math.min(1, k[i]) * 255;
    return datenTex(d, N);
  })();
  // Große, runde Wegplatten: R Abstand zur Fuge, G Ton je Platte, B zweiter Ton
  const platten = (() => {
    const N = 512, Z = 8, d = new Uint8Array(N * N * 4), px = [], py = [], ton = []; samen = 321;
    for (let j = 0; j < Z; j++) for (let i = 0; i < Z; i++) { px.push(i + .5 + (zf() - .5) * .45 + (j % 2) * .5 - .25); py.push(j + .5 + (zf() - .5) * .4); ton.push(zf(), zf()); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N * Z, v = y / N * Z, ci = Math.floor(u), cj = Math.floor(v); let a = 9, b = 9, w = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const k = ((cj + dj + Z) % Z) * Z + (ci + di + Z) % Z, X = px[k] + Math.floor((ci + di) / Z) * Z - u, Y = py[k] + Math.floor((cj + dj) / Z) * Z - v, q = Math.sqrt(X * X + Y * Y);
        if (q < a) { b = a; a = q; w = k; } else if (q < b) b = q;
      }
      const i = (y * N + x) * 4; d[i] = Math.min(1, (b - a) * 1.55) * 255; d[i + 1] = ton[w * 2] * 255; d[i + 2] = ton[w * 2 + 1] * 255; d[i + 3] = 255;
    }
    return datenTex(d, N);
  })();

  // ---------- Gemeinsame Uniforms ----------
  const L = {
    lRausch: { value: rausch }, lPlatten: { value: platten }, lSonneW: { value: STIL.welt }, gSchnee: { value: weihnachten ? 1 : 0 },
    lForm: { value: new T.Vector4(...FARBEN[0].form) }, lKuppe: { value: 0 }, lWolken: { value: 1 }, lScheibe: { value: new T.Color(1, 1, 1) },
    lNebel: { value: lin("#dcedf6") }, lDreh: { value: new T.Matrix3() }, lBlick: { value: 0 },
  };

  // ---------- Himmel (rundum, Richtung in Weltkoordinaten) ----------
  const KOPF = STIL.KOPF + `
    uniform mat3 lDreh; uniform vec3 lSonneW, lScheibe, lNebel; uniform float lWolken; uniform sampler2D lRausch;
    vec3 himmelRund( vec3 d ) { vec3 c = sHimmel( lDreh * normalize( vec3( d.x, max( d.y, 0. ), d.z ) ) ); return mix( lNebel, c, smoothstep( -.004, .06, d.y ) ); }`;
  const eig = new T.Matrix3(), blickR = new T.Vector3();
  // Beim Abbild für die Spiegelungen (kurze Sichtweite) gilt die Welt selbst als Blickraum
  const vorBild = (r, szene, kam) => {
    if (kam.far > 200) L.lDreh.value.setFromMatrix4(kam.matrixWorldInverse); else L.lDreh.value.copy(eig);
    if (szene.fog) L.lNebel.value.copy(szene.fog.color);
    if (H.wolkenMat) L.lWolken.value = H.wolkenMat.opacity;
    kam.getWorldDirection(blickR); L.lBlick.value = Math.round(Math.atan2(blickR.x, -blickR.z) / .0095) * .0095;
  };
  function himmel() {
    const m = new T.ShaderMaterial({
      uniforms: { ...STIL.U, ...L }, side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: `varying vec3 vd;void main(){vd=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*100.,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}`,
      fragmentShader: KOPF + `
      varying vec3 vd;
      float streu(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){vec3 d=normalize(vd);float el=d.y,s=max(dot(d,lSonneW),0.);
       vec3 c=himmelRund(d);c*=1.+.16*pow(s,5.)*(1.-sNacht);float az=atan(d.x,-d.z)*.1591549;
       vec3 licht=mix(mix(sLicht,vec3(1.),.62),sHorizont,.18),schatten=mix(sHorizont,sOben,.4)*.92;
       licht=mix(licht,mix(sOben,sHorizont,.7)*1.15,sNacht*.8);schatten=mix(schatten,mix(sOben,sHorizont,.35),sNacht*.8);
       if(sNacht>.01){vec2 g=vec2(az*330.,asin(clamp(el,-1.,1.))*52.),z=floor(g);float h=streu(z);
        vec2 v=(vec2(streu(z+7.),streu(z+3.))-.5)*.7;float st=smoothstep(.05+.13*fract(h*37.),.0,length(fract(g)-.5-v))*step(.62,h);
        c+=vec3(.8,.9,1.)*st*(.65+.35*sin(sZeit*(1.+h*2.)+h*60.))*sNacht*smoothstep(.03,.2,el)*(.3+.7*fract(h*91.))*(1.-smoothstep(.96,.995,s));}
       if(el>-.01&&lWolken>.01){
        vec2 p=d.xz/(el+.16);float a=texture2D(lRausch,p*vec2(.075,.05)+vec2(sZeit*.0016,0.)).r,b=texture2D(lRausch,p*vec2(.19,.12)+vec2(sZeit*.003,.4)).g;
        float f=a*.72+b*.36;c=mix(c,mix(schatten,licht,smoothstep(.45,.95,f+s*s*.2)),smoothstep(.52,.88,f)*smoothstep(.06,.26,el)*.5*lWolken*(1.-.5*sNacht));
        for(int i=0;i<2;i++){float q=float(i);
         vec2 u=vec2(az*(11.-q*4.)+sZeit*(.0011+q*.0009)+q*.37,el*(2.9-.9*q)+q*.31);
         float g=texture2D(lRausch,vec2(az*(5.-q*2.)+q*.53+sZeit*.0008,.21+q*.4)).b*.95+.17-.26*smoothstep(.86,.995,s);
         float gr=.05+.12*q+(.16+.08*q)*smoothstep(.44,.88,g),fu=.035+.12*q;
         float ball=texture2D(lRausch,u).a,fein=texture2D(lRausch,u*2.7).a;
         float hh=(gr-el)*15.+ball*.95+fein*.34-.95;
         float dw=smoothstep(0.,.16,hh)*smoothstep(.42,.55,g)*smoothstep(fu-.03,fu+.035,el+.02*ball);
         float ob=clamp(ball*.95+fein*.45-.2+(el-fu)/(gr-fu+.03)*.6-.42,0.,1.);
         vec3 wf=mix(schatten,licht,ob);wf+=sLicht*(pow(s,10.)*.16+(1.-smoothstep(0.,.5,hh))*.16*(.3+s));
         c=mix(c,wf,dw*(.9-.22*q)*lWolken*(1.-.35*sNacht));}}
       c=mix(c,mix(sLicht,sHorizont,.15+.45*sNacht),.42*smoothstep(.95,.9992,s)*(.35+.65*lWolken));
       float sch=smoothstep(.99935,.99955,s)*lWolken;vec3 r=normalize(cross(lSonneW,vec3(0.,1.,0.)));
       vec3 sf=mix(mix(sLicht,vec3(1.),.75)*1.5,vec3(.93,.96,1.)*(.82+.3*texture2D(lRausch,vec2(dot(d,r),el-lSonneW.y)*2.9+.2).r),sNacht);
       c=mix(c,sf,sch*smoothstep(-.01,.01,el));
       c+=(streu(gl_FragCoord.xy)-.5)*.006;
       gl_FragColor=vec4(c,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }`,
    });
    m.color = new T.Color(1, 1, 1);               // lauf.js setzt sie in Sonderleveln; die Farben kommen aber aus der Farbregie
    const k = new T.Mesh(new T.SphereGeometry(1, 28, 18), m); k.frustumCulled = false; k.renderOrder = 20; k.onBeforeRender = vorBild; return k;
  }
  const wolken = () => new T.Group();             // die Wolken stecken jetzt im Himmel
  function sonnenScheibe() { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([], 3)); const o = new T.Mesh(g, new T.MeshBasicMaterial()); o.material.color = L.lScheibe.value; o.frustumCulled = false; return o; }   // ebenso Sonne und Mond

  // ---------- Vier Bergketten im Dunst, immer im Blickfeld ----------
  function ferne() {
    const S = 230, pos = [], idx = [];
    for (let k = 0; k < 5; k++) for (let i = 0; i <= S; i++) { const b = pos.length / 3; pos.push(i - S / 2, k, 0, i - S / 2, k, 1); if (i < S) idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new T.ShaderMaterial({
      uniforms: { ...STIL.U, ...L }, side: T.DoubleSide, depthWrite: true, fog: false,
      vertexShader: `uniform float lBlick;uniform vec4 lForm;varying float vk,vg,ve,vq;varying vec3 vd;
      void main(){float k=position.y,a=lBlick+position.x*.0095,q=a,ph=(cameraPosition.x-cameraPosition.z)*(.00022-.00004*k)+k*2.7;
       // ganze Frequenzen: der Ring schließt sich beim Abbiegen ohne Naht
       float weich=.5+.26*sin(q*(4.+k)+ph)+.2*sin(q*(9.+k*2.)-ph*1.4+k)+.06*sin(q*(23.+k)+ph*2.);
       float spitz=(1.-abs(sin(q*(3.+k)+ph)))*.62+.3*(1.-abs(sin(q*(8.+k)-ph)))+.09*(1.-abs(sin(q*(21.+k)+ph)));
       float insel=max(0.,sin(q*(4.+k)+ph*1.2)*.7+sin(q*(9.+k)+k*2.)*.42-.12);insel=smoothstep(0.,.55,insel)*(.62+.2*sin(q*17.+k)+.1*sin(q*39.));
       float wipfel=.42+.2*sin(q*(5.+k)+ph)+.13*abs(sin(q*(31.-k*3.)+k))+.09*abs(sin(q*(53.-k*5.)+2.*k));
       vg=.012+(.052+.026*k)*dot(lForm,vec4(weich,spitz,insel,wipfel));if(k>3.5)vg=.05;ve=mix(-.03,vg,position.z);vk=k;vq=q;
       vd=vec3(sin(a),ve,-cos(a));vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*vd*100.,1.);gl_Position=vec4(p.xy,p.w*(k>3.5?.9997:.9998+.00004*k),p.w);}`,
      fragmentShader: KOPF + `
      uniform vec3 sHell,sDunkel,sA2;uniform float lKuppe;varying float vk,vg,ve,vq;varying vec3 vd;
      float streu(float n){return fract(sin(n*91.7)*43758.5453);}
      // Baumgruppen zwischen Wiese und Bergen: runde Kronen in zwei Reihen
      vec4 baeume(float s){vec4 r=vec4(0.);
       for(int j=0;j<2;j++){float q=float(j),N=230.-80.*q,x=(vq+(cameraPosition.x-cameraPosition.z)*(.0004+.0003*q))*N*.1591549,w=6.2831853/N;
        for(int i=-1;i<2;i++){float z=floor(x)+float(i),h=streu(mod(z,N)+q*300.),gr=smoothstep(.46,.68,texture2D(lRausch,vec2(z/N*4.,.13+q*.31)).r+.12*(h-.5))*lWolken;
         if(gr<.3)continue;
         float R=w*(.5+.62*h)*(.4+.6*gr);vec2 m=vec2((z+.5+.5*(streu(z+q*7.)-.5)-x)*w,ve-(-.02-.004*q+R*1.05));
         float dd=length(m*vec2(1.,m.y<0.?.45:.86));if(dd<R){float l=clamp(.5+m.y/R*.42+m.x/R*.2*sign(.001-s)+(texture2D(lRausch,vec2(m.x+z*.13,m.y)*9.).a-.5)*.7,0.,1.);
          r=vec4(mix(mix(sDunkel*.8,mix(sHell,sA2,.22*h),l*l*.75),mix(sOben,sDunkel,.35)*(.5+.5*l),sNacht*.8),1.);r.rgb+=sLicht*smoothstep(R*.8,R,dd)*step(0.,m.y)*.16;r.a=.62+.16*q;}}}
       return r;}
      void main(){vec3 d=normalize(vd);float s=max(dot(d,lSonneW),0.),f=vk/3.;
       if(vk>3.5){vec4 b=baeume(s);if(b.a<.01)discard;gl_FragColor=vec4(mix(lNebel+sLicht*sHof*.45*pow(s,6.),b.rgb,b.a*smoothstep(-.032,-.006,ve)),1.);}else{
       vec3 weit=himmelRund(vec3(d.x,.07,d.z)),nah=mix(sDunkel,sHell,.12+.3*f);
       float t=texture2D(lRausch,vec2(vq*.6366+vk*.3,ve*5.)).r;
       vec3 berg=mix(nah*(.72+.56*t),mix(sOben,weit,.45),.2+f*.55);berg=mix(berg,mix(sOben,sSchatten,.35)*(.8+.4*t),lKuppe*(.62-.3*f));
       berg=mix(berg,mix(vec3(1.),weit,.35+.3*f+.3*sNacht),lKuppe*smoothstep(.5,.7,(ve+.01)/(vg+.01)+(t-.5)*.6)*.85);
       vec3 c=mix(lNebel+sLicht*sHof*.45*pow(s,6.),berg,smoothstep(-.002,vg*.62+.004,ve)*(.94-.3*f));
       c+=sLicht*smoothstep(vg-.0045,vg,ve)*(.07+.38*pow(s,5.))*(1.-.35*f);
       gl_FragColor=vec4(c,1.);}
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }`,
    });
    const k = new T.Mesh(g, m); k.frustumCulled = false; k.renderOrder = 15; k.onBeforeRender = vorBild;
    const gr = new T.Group(); gr.add(k); return gr;
  }

  // ---------- Beleuchtete Materialien mit eigener Farbrechnung ----------
  // vert: GLSL nach begin_vertex (transformed ändern), frag: setzt diffuseColor.rgb; oben: Normale aus der Form, auch auf Rückseiten
  function material(name, { kopfV = "", vert = "", kopfF = "", frag = "", extra = {}, opt = {}, oben = false, flach = false }) {
    const m = new T.MeshLambertMaterial(opt);
    m.onBeforeCompile = (sh) => {
      STIL.haken(sh); Object.assign(sh.uniforms, L, extra);
      sh.vertexShader = "uniform sampler2D lRausch;uniform float sZeit;\n" + kopfV + "\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n" + vert);
      sh.fragmentShader = sh.fragmentShader.replace("void main() {", "uniform sampler2D lRausch,lPlatten;uniform vec3 lSonneW;\n" + kopfF + "\nvoid main() {")
        .replace("#include <map_fragment>", frag).replace("#include <color_fragment>", "");
      if (oben) sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_begin>", "float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;");
      // flache Böden bekommen kaum Lichtkante: im flachen Blick würde sonst die ganze Fläche ausbleichen
      if (flach) sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", T.ShaderChunk.opaque_fragment.split("* sRand *").join("* sRand * .1 *")).replace("#include <fog_fragment>", T.ShaderChunk.fog_fragment.replace("sF + sBodenDunst *", "sF + sBodenDunst * .5 *"));
    };
    m.customProgramCacheKey = () => "land-" + name; return m;
  }
  const WELTORT = "vWelt = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;";
  // Böden liegen flach in der Sonne: etwas dunkler und kräftiger, damit sich Figur, Törtchen und Pfeile abheben
  const SATT = `vec3 satt( vec3 c ) { float g = dot( c, vec3( .3, .59, .11 ) ); return max( mix( vec3( g ), c, 1.12 ), 0. ) * .74; }\n`;
  const BODENFARBE = SATT + `
    vec3 bodenFarbe( vec2 p, vec3 hell, vec3 dunkel, vec3 a, vec3 b ) {
      vec4 x = texture2D( lRausch, p * .013 ), y = texture2D( lRausch, p * .061 + .37 );
      vec3 c = mix( dunkel, hell, clamp( .6 + ( x.r - .5 ) * 1.15 + ( y.g - .5 ) * .5, 0., 1. ) );
      c = mix( c, mix( a, hell, .35 ), smoothstep( .52, .8, x.b ) * .4 ); return mix( c, mix( b, hell, .45 ), smoothstep( .58, .86, x.g ) * .3 ); }`;
  const streifen = (p) => `{ vec2 s = normalize( lSonneW.xz ); float q = texture2D( lRausch, vec2( dot( ${p}, vec2( - s.y, s.x ) ) * .035, dot( ${p}, s ) * .006 + sZeit * .002 ) ).r; diffuseColor.rgb *= 1. + smoothstep( .5, .78, q ) * .2 * ( 1. - .6 * sNacht ) * sLicht; }`;

  // ---------- Boden ----------
  let flaeche = null;
  const bodenMat = material("boden", { flach: true,
    kopfV: "varying vec3 vWelt;", vert: WELTORT,
    kopfF: "varying vec3 vWelt;uniform vec3 sHell,sDunkel,sA1,sA2;uniform float gSchnee,lWolken;" + BODENFARBE + KAUSTIK,
    frag: `{ vec2 p = vWelt.xz; diffuseColor.rgb = bodenFarbe( p, sHell, sDunkel, sA2, sA1 );
      vec4 n = texture2D( lRausch, p * .33 ); diffuseColor.rgb *= 1. + ( n.g - .5 ) * .3;
      float sn = texture2D( lRausch, p * .031 + .11 ).r * .62 + texture2D( lRausch, p * .17 ).g * .3 + n.r * .12;
      diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .66, .74, .95 ), vec3( .95, .97, 1. ), smoothstep( .48, .62, sn ) ), gSchnee * smoothstep( .45, .53, sn ) * .8 );
      ${streifen("p")} diffuseColor.rgb = satt( diffuseColor.rgb ); if( lWolken < .99 ) diffuseColor.rgb += diffuseColor.rgb * sLicht * kaustik( p, sZeit ) * .5 * ( 1. - lWolken ); }`,
  });
  function bodenFlaeche() {
    const g = new T.Group(); flaeche = new T.Mesh(geteilt(new T.PlaneGeometry(420, 420).rotateX(-PI / 2)), bodenMat);
    flaeche.position.y = -.12; flaeche.receiveShadow = true; flaeche.renderOrder = 6; g.add(flaeche); return g;
  }
  function bodenFolgen(px, pz) { if (flaeche) { flaeche.position.x = px; flaeche.position.z = pz; } }

  // ---------- Weg ----------
  const wegMats = [], steinFarben = (z) => { const P = ZONEN()[z].leit; return { wA: { value: P.weg.clone() }, wB: { value: P.weg.clone().lerp(P.schatten, .24).lerp(P.a2, .1) }, wC: { value: P.dunkel.clone().lerp(P.hell, .45) } }; };
  const wegMat = (z, art) => wegMats[z] || (wegMats[z] = material(art ? "erdweg" : "platten", { flach: true,
    kopfV: "varying vec3 vWelt;varying vec2 vQuer;", vert: WELTORT + "vQuer = uv;",
    kopfF: "varying vec3 vWelt;varying vec2 vQuer;uniform vec3 wA,wB,wC;uniform float wSand;" + SATT + (art ? KAUSTIK : ""), extra: { ...steinFarben(z), wSand: { value: art === "sand" ? 1 : 0 } },
    frag: art ? `{ vec2 p = vWelt.xz; vec4 a = texture2D( lRausch, p * .07 ), b = texture2D( lRausch, p * .29 );
      vec3 c = mix( wB, wA, clamp( .5 + ( a.r - .5 ) * 1.3 + ( b.g - .5 ) * .45, 0., 1. ) ); float u = abs( vQuer.x - .5 );
      float spur = smoothstep( .1, .0, abs( u - .235 + ( a.g - .5 ) * .05 ) ) * ( 1. - wSand ); c *= 1. - spur * .26;
      float rand = smoothstep( .36, .5, u + ( b.r - .5 ) * .16 ) + ( 1. - wSand ) * smoothstep( .1, .0, u + ( b.g - .4 ) * .22 ) * .5; c = mix( c, mix( wC * ( .55 + .4 * b.r ), wB, .3 ), clamp( rand, 0., 1. ) * .75 );
      c *= 1. + wSand * .07 * sin( p.y * 5. + p.x * 1.6 + a.r * 14. ); diffuseColor.rgb = satt( c ) * mix( vec3( 1. ), vec3( 1.3, 1.16, 1.12 ), wSand ); ${streifen("p")} diffuseColor.rgb += diffuseColor.rgb * sLicht * kaustik( p, sZeit ) * .5 * wSand; }`
      : `{ vec2 p = vWelt.xz / 8., s = normalize( lSonneW.xz ); vec4 k = texture2D( lPlatten, p ), a = texture2D( lRausch, vWelt.xz * .045 ), b = texture2D( lRausch, vWelt.xz * .37 );
      float h = smoothstep( .05, .34, k.r ), h2 = smoothstep( .05, .34, texture2D( lPlatten, p + s * .008 ).r );
      vec3 c = mix( wB, wA, clamp( .3 + k.g * .62 + ( a.r - .5 ) * .7, 0., 1. ) ); c *= .86 + .1 * k.b + ( b.g - .5 ) * .1;
      c *= 1. + clamp( h - h2, -.6, .6 ) * .3;
      c = mix( mix( wB * .84, wC, .25 ) * ( .86 + .2 * b.r ), c, smoothstep( .03, .13, k.r + ( b.r - .5 ) * .05 ) ); diffuseColor.rgb = satt( c ); ${streifen("vWelt.xz")} }`,
  }));
  const flachCache = new Map();
  function wegFuer(laenge, breite, z) {
    const art = ZONEN()[z].weg, b = art ? breite + .7 : breite, key = b.toFixed(2) + "/" + laenge.toFixed(2);
    // Erd- und Sandweg sind breiter und 6 mm höher, damit sie in der Ecke zur nächsten Welt nicht flimmern
    if (!flachCache.has(key)) flachCache.set(key, geteilt(new T.PlaneGeometry(b, laenge).rotateX(-PI / 2).translate(0, art ? .006 : 0, 0)));
    const k = new T.Mesh(flachCache.get(key), wegMat(z, art)); k.receiveShadow = true; k.renderOrder = 5; return k;
  }
  // Randstein: weich gerundet, Fugen im Shader
  const kantenGeo = (() => {
    const P = [[-.115, -.05], [-.115, .035], [-.105, .06], [-.08, .075], [.08, .075], [.105, .06], [.115, .035], [.115, -.05]], pos = [], nor = [], idx = [];
    P.forEach(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const z of [-.5, .5]) { pos.push(x, y, z); nor.push(-(b[1] - a[1]) / l, (b[0] - a[0]) / l, 0); } if (i) { const q = i * 2; idx.push(q - 2, q - 1, q, q, q - 1, q + 1); } });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return geteilt(g);
  })();
  const kantenMats = [];
  function kante(laenge, z = 0) {
    const m = kantenMats[z] || (kantenMats[z] = material("kante", {
      kopfV: "varying vec2 vLang;", vert: "vLang = vec2( position.z * length( modelMatrix[2].xyz ), position.y );",
      kopfF: "varying vec2 vLang;uniform vec3 wA,wB;", extra: steinFarben(z),
      frag: `{ float k = vLang.x / .92, f = abs( fract( k ) - .5 ), t = fract( sin( floor( k ) * 12.9 ) * 43758.5 ); diffuseColor.rgb = mix( mix( wA, vec3( 1. ), .3 ), wB, .5 * t ) * ( 1.06 - .5 * smoothstep( .44, .5, f ) ) * ( .72 + .28 * smoothstep( -.05, .06, vLang.y ) ); }`,
    }));
    const k = new T.Mesh(kantenGeo, m); k.scale.z = laenge; k.receiveShadow = true; return k;
  }

  // ---------- Formen für Hecken, Gras und Blumen ----------
  // art: x Sorte (0 Laub, 1 Blättchen, 2 Blütenblatt, 3 Blütenmitte, 4 Stiel), y Helligkeit, z Windanteil, w Saat
  class Form {
    constructor() { this.p = []; this.n = []; this.a = []; this.i = []; }
    v(p, n, a) { this.p.push(...p); this.n.push(...n); this.a.push(...a); return this.p.length / 3 - 1; }
    blatt(P, N, gr, hell, saat, wind = .4, sorte = 1) {
      const r = [zf() - .5, zf() - .5, zf() - .5], q = r[0] * N[0] + r[1] * N[1] + r[2] * N[2]; let t = r.map((v, k) => v - N[k] * q); const l = Math.hypot(...t) || 1; t = t.map(v => v / l);
      const s = [N[1] * t[2] - N[2] * t[1], N[2] * t[0] - N[0] * t[2], N[0] * t[1] - N[1] * t[0]], hin = .25 + zf() * .6;
      const pt = (u, v, h, f) => this.v([0, 1, 2].map(k => P[k] + (t[k] * u + s[k] * v + N[k] * h) * gr), N, [sorte, hell * f, wind, saat]);
      const A = pt(0, 0, -.1, .8), B = pt(.45, .32, hin * .5, 1), C = pt(.45, -.32, hin * .5, .92), D = pt(1.05, 0, hin, 1.12); this.i.push(A, B, C, B, D, C);
    }
    // runde Blüte, Achse N
    bluete(P, N, gr, saat, wind = .3, fein = 3) {
      const h = Math.abs(N[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let t = [N[1] * h[2] - N[2] * h[1], N[2] * h[0] - N[0] * h[2], N[0] * h[1] - N[1] * h[0]]; const l = Math.hypot(...t); t = t.map(v => v / l);
      const s = [N[1] * t[2] - N[2] * t[1], N[2] * t[0] - N[0] * t[2], N[0] * t[1] - N[1] * t[0]];
      const pt = (x, y, h2, so, he) => this.v([0, 1, 2].map(k => P[k] + (t[k] * x + s[k] * y + N[k] * h2) * gr), N, [so, he, wind, saat]);
      const R = fein > 3 ? [[.12, 0, .02], [.5, -.36, .15], [.88, -.34, .2], [1.05, 0, .15], [.88, .34, .2], [.5, .36, .15]] : [[.1, 0, .02], [.72, -.38, .17], [1.03, 0, .15], [.72, .38, .17]];
      for (let b = 0; b < 5; b++) { const w = b / 5 * 2 * PI + saat * 6, c = Math.cos(w), q = Math.sin(w), id = R.map(([r, v, h2], i) => pt(c * r - q * v, q * r + c * v, h2, 2, i ? .78 + r * .26 : .55)); for (let i = 2; i < id.length; i++) this.i.push(id[0], id[i - 1], id[i]); }
      const m = pt(0, 0, .26, 3, 1.1), k = []; for (let i = 0; i < 3; i++) k.push(pt(Math.cos(i * 2.0944) * .32, Math.sin(i * 2.0944) * .32, .12, 3, .8)); for (let i = 0; i < 3; i++) this.i.push(m, k[i], k[(i + 1) % 3]);
    }
    fertig() { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3)); g.setAttribute("art", new T.Float32BufferAttribute(this.a, 4)); g.setIndex(this.i); return geteilt(g); }
  }

  // ---------- Hecke: rund, üppig, aus Laubballen; ein 3-m-Stück wird aneinandergereiht ----------
  const STUECK = 3, heckenFormen = new Map();
  function heckenForm(h, d, quer) {
    const key = [h, d, quer].join("/"); if (heckenFormen.has(key)) return heckenFormen.get(key);
    samen = 1234; const f = new Form(), r = d / 2, bogen = PI * r, ganz = 2 * h + bogen, NS = handy ? 14 : 24, NZ = handy ? 12 : 22, ballen = [];
    for (let i = 0; i < 40; i++) ballen.push([(i % 10 + zf()) / 10 * ganz, (Math.floor(i / 10) + zf() * .9) / 4 * STUECK - STUECK / 2, .4 + .2 * zf()]);
    const profil = (s) => { if (s < h) return [-r, s, -1, 0]; if (s > h + bogen) return [r, ganz - s, 1, 0]; const w = (s - h) / r; return [-Math.cos(w) * r, h + Math.sin(w) * r, -Math.cos(w), Math.sin(w)]; };
    // Ballen liegen flach und lang: aus dem schrägen Blick des Läufers wirken sie dadurch rund
    const beule = (s, z) => { let b = 0; for (const [bs, bz, br] of ballen) { let q = Math.abs(z - bz); q = Math.min(q, STUECK - q) / 1.55; const p = (s - bs) / .72, e = 1 - (q * q + p * p) / (br * br); if (e > 0) b = Math.max(b, Math.sqrt(e) * (.55 + br * .8)); } return Math.min(1, b); };
    // Beulen gehen seitlich nur nach innen: die Wand bleibt so dick wie bisher und ragt nicht in den Weg
    const ort = (s, z) => { const [x, y, nx, ny] = profil(Math.min(ganz, Math.max(0, s))), b = beule(s, z), o = -.17 + .17 * b + ny * .1 * b; return [x + nx * o, y + ny * o, z, b]; };
    const e = .03, normal = (s, z) => {
      const a = ort(s - e, z), b = ort(s + e, z), c = ort(s, z - e), g = ort(s, z + e), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [g[0] - c[0], g[1] - c[1], g[2] - c[2]], [, , nx, ny] = profil(Math.min(ganz, Math.max(0, s)));
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = (Math.hypot(...n) || 1) * (n[0] * nx + n[1] * ny < 0 ? -1 : 1); return n.map(q => q / l);
    };
    const hell = (y, b) => (.42 + .58 * b) * (.55 + .45 * Math.min(1, y / h));
    for (let i = 0; i <= NS; i++) for (let j = 0; j <= NZ; j++) {
      const s = i / NS * ganz, z = (j / NZ - .5) * STUECK, p = ort(s, z); f.v(p.slice(0, 3), normal(s, z), [0, hell(p[1], p[3]), .12 * Math.max(0, p[1] - .6), .5]);
      if (i && j) { const a = i * (NZ + 1) + j; f.i.push(a - NZ - 2, a - NZ - 1, a, a - NZ - 2, a, a - 1); }
    }
    // gewölbte Stirnseiten: an der Abbiegung sieht man auf das Ende
    for (const e2 of [-1, 1]) { let alt = null; for (const [k, zu] of handy ? [[.98, 0], [.72, .15], [0, .22]] : [[.98, 0], [.86, .1], [.55, .19], [0, .23]]) {
      const reihe = []; for (let i = 0; i <= NS; i++) { const s = i / NS * ganz, p = ort(s, e2 * STUECK / 2), y0 = Math.min(h, p[1]), N = [p[0] * (1 - k * .2), Math.max(0, p[1] - h) * k, e2 * (1.05 - k)], l = Math.hypot(...N) || 1;
        reihe.push(f.v([p[0] * k, y0 + (p[1] - y0) * k, e2 * (STUECK / 2 + zu)], N.map(v => v / l), [0, hell(p[1], .35 + .4 * Math.sin(i * 2.1 + k * 7) ** 2), 0, .5])); }
      if (alt) for (let i = 1; i <= NS; i++) f.i.push(alt[i - 1], alt[i], reihe[i], alt[i - 1], reihe[i], reihe[i - 1]); alt = reihe; } }
    const grob = f.i.length;                       // bis hierher reicht die Form für weit entfernte Hecken, danach kommen Blätter und Blüten
    const auf = (n, wo, tun) => { for (let i = 0; i < n; i++) { const s = wo(), z = (zf() - .5) * STUECK * .98, p = ort(s, z); tun(p, normal(s, z), hell(p[1], p[3])); } };
    const oben = () => h - .1 + zf() * (bogen + .2), rund = () => zf() * ganz;
    auf(handy ? 62 : 120, quer ? oben : rund, (p, n, l) => f.blatt(p.slice(0, 3), n, (quer ? .1 : .12) + .1 * zf(), Math.min(1.15, l + .25), zf()));
    auf(quer ? 5 : 8, () => quer ? h + zf() * bogen : (zf() < .5 ? .35 + zf() * (h - .2) : ganz - .35 - zf() * (h - .2)), (p, n) => f.bluete([p[0] + n[0] * .03, p[1] + n[1] * .03, p[2]], n, .075 + .035 * zf(), zf()));
    if (!quer) for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) {   // Blumensaum am Fuß
      const z = (i + zf()) / 7 * STUECK - STUECK / 2, x = sx * (r + .015 + zf() * .07), y = .1 + .13 * zf(), N = [sx * .45, .87, .2 * (zf() - .5)], l = Math.hypot(...N);
      f.blatt([sx * r * .93, .0, z], [sx * .5, .85, .1], .2, .85, zf(), .2); f.blatt([sx * r * .93, .02, z + .1], [sx * .6, .75, -.2], .17, .95, zf(), .2);
      if (i % 3 !== 2) f.bluete([x, y, z], N.map(q => q / l), .07 + .03 * zf(), zf(), .25);
    }
    // Der Schattendurchlauf zeichnet nur eine grobe Hülle: sie steht als eigener Bereich am Ende der Indexliste
    const voll = f.i.length, su = 2, zu = 3, V = (i, j) => Math.min(i, NS) * (NZ + 1) + Math.min(j, NZ);
    for (let i = 0; i < NS; i += su) for (let j = 0; j < NZ; j += zu) f.i.push(V(i, j), V(i, j + zu), V(i + su, j + zu), V(i, j), V(i + su, j + zu), V(i + su, j));
    const g = f.fertig(); g.setDrawRange(0, voll); g.userData.voll = voll; g.userData.grob = grob; heckenFormen.set(key, g); return g;
  }
  const PFLANZE_V = "attribute vec4 art; varying vec3 vFa; varying vec4 vArt;\n";
  const windV = `vec3 wp = ( modelMatrix * instanceMatrix * vec4( transformed, 1. ) ).xyz;
    float bg = sin( sZeit * 1.5 + wp.x * .3 + wp.z * .27 ) + .45 * sin( sZeit * 3.3 + wp.x * .9 + art.w * 6.3 );\n`;
  const heckenMats = [];
  function heckenMat(z) {
    if (heckenMats[z]) return heckenMats[z]; const F = FARBEN[z];
    return heckenMats[z] = material("hecke", {
      kopfV: PFLANZE_V + "varying vec3 vOrt;uniform vec3 hHell,hDunkel,b1,b2,b3;uniform float hSchnee;",
      extra: { hHell: { value: lin(F.hecke[0]) }, hDunkel: { value: lin(F.hecke[1]) }, b1: { value: lin(F.bluete[0]) }, b2: { value: lin(F.bluete[1]) }, b3: { value: lin(F.bluete[2]) }, hSchnee: { value: F.schnee || (weihnachten && z !== 7) ? 1 : 0 }, hLeucht: { value: F.leucht || 0 } },
      vert: windV + `transformed += normal * bg * .035 * art.z; vArt = art; vOrt = wp; vec3 nw = normalize( mat3( modelMatrix ) * mat3( instanceMatrix ) * normal );
        vec4 ra = texture2D( lRausch, wp.xz * .045 + wp.y * .03 ); float wahl = fract( art.w * .5 + ra.b * 2.3 );
        vec3 laub = mix( hDunkel, hHell, clamp( art.y * 1.05 + ( ra.r - .5 ) * .5, 0., 1.1 ) ), bl = wahl < .4 ? b1 : wahl < .72 ? b2 : b3;
        vFa = art.x < .5 ? laub : art.x < 1.5 ? mix( laub, hHell * 1.12, .35 + .3 * art.w ) : art.x < 2.5 ? bl * art.y : art.x < 3.5 ? vec3( 1., .74, .2 ) * art.y : laub;
        if( hSchnee > .5 && art.x < 1.5 ) vFa = mix( vFa, vec3( .92, .955, 1. ) * ( .82 + .2 * art.y ), smoothstep( .3, .62, nw.y + ( ra.g - .5 ) * .5 ) * smoothstep( .7, 1.3, wp.y ) );\n`,
      kopfF: "varying vec3 vFa;varying vec4 vArt;varying vec3 vOrt;uniform float hLeucht;",
      frag: "diffuseColor.rgb = vFa; if( vArt.x < .5 ) { vec2 q = vec2( ( vOrt.x + vOrt.z ) * .62, vOrt.y * 1.15 + ( vOrt.x - vOrt.z ) * .12 ); float bl = texture2D( lRausch, q * .55 ).a * .6 + texture2D( lRausch, q * 1.3 + .3 ).a * .4; diffuseColor.rgb *= .62 + .75 * bl; } { float ge = pow( sGegen( - normalize( vViewPosition ) ), 4. ); totalEmissiveRadiance += vFa * sLicht * ge * .12 * step( .5, vArt.x ) + vFa * hLeucht * .75 * step( 1.5, vArt.x ); }",
      opt: { side: T.DoubleSide }, oben: true,
    });
  }
  const mt = new T.Matrix4(), qt = new T.Quaternion(), pt3 = new T.Vector3(), sk3 = new T.Vector3(), HOCH = new T.Vector3(0, 1, 0), eu = new T.Euler();
  const schattenAn = (r, o, k, sk, g) => g.setDrawRange(g.userData.voll, Infinity), schattenAus = (r, o, k, sk, g) => g.setDrawRange(0, g.userData.voll);
  const heckenBlick = new T.Vector3(), heckeFern = function (r, sz, kam, g) {
    const v = this.worldToLocal(heckenBlick.setFromMatrixPosition(kam.matrixWorld)), weit = Math.hypot(v.x, Math.max(0, Math.abs(v.z) - this.userData.halb));
    g.setDrawRange(0, weit > 34 ? g.userData.grob : g.userData.voll);
  };
  function heckeFuer(laenge, z, hoehe = 1.45, dicke = .8) {
    const quer = hoehe > 1.46, n = Math.max(1, Math.round(laenge / STUECK)), l = laenge / n, k = new T.InstancedMesh(heckenForm(hoehe, dicke, quer), heckenMat(z), n);
    for (let i = 0; i < n; i++) { qt.setFromAxisAngle(HOCH, (i * 7 + n) % 3 === 1 ? PI : 0); k.setMatrixAt(i, mt.compose(pt3.set(0, 0, -laenge / 2 + (i + .5) * l), qt, sk3.set(1, 1, l / STUECK))); }
    k.userData.halb = laenge / 2; k.onBeforeRender = heckeFern; k.onBeforeShadow = schattenAn; k.onAfterShadow = schattenAus;
    k.castShadow = k.receiveShadow = true; const g = new T.Group(); g.add(k); return g;
  }
  const blumenFuer = () => new T.Group();         // der Blumensaum gehört jetzt zur Hecke

  // ---------- Gras ----------
  const grasForm = (() => {
    samen = 555; const f = new Form(), n = handy ? 7 : 10;
    for (let i = 0; i < n; i++) {
      const w = i * 2.4, r = Math.sqrt((i + .3) / n) * .3, x = Math.cos(w) * r, z = Math.sin(w) * r, h = (.55 - .25 * r / .3) * (.7 + .5 * zf()), d = w + zf() - .5, dx = Math.cos(d), dz = Math.sin(d), s = zf(), ne = h * (.35 + .4 * zf());
      const q = d + PI / 2 + (zf() - .5) * 1.6, sx = Math.cos(q), sz = Math.sin(q), b = .024 + .012 * zf(), P = (u, t, br) => f.v([x + dx * ne * t * t + sx * b * br * u, h * t * (1 - .15 * t), z + dz * ne * t * t + sz * b * br * u], [dx * .25, .94, dz * .25], [4, t, t * t, s]);
      const a = P(-1, 0, .8), c = P(1, 0, .8), e = P(-1, .5, 1), g = P(1, .5, 1), o = P(0, 1, 0); f.i.push(a, c, e, e, c, g, e, g, o);
    }
    return f.fertig();
  })();
  const wiesenUni = (z) => { const P = ZONEN()[z].leit; return { hHell: { value: P.hell.clone() }, hDunkel: { value: P.dunkel.clone() }, hA: { value: P.a2.clone() }, hB: { value: P.a1.clone() } }; };
  const grasMats = [];
  const grasMat = (z) => grasMats[z] || (grasMats[z] = material("gras", {
    kopfV: PFLANZE_V + "uniform vec3 hHell,hDunkel,hA,hB;" + BODENFARBE, extra: wiesenUni(z),
    vert: windV + `transformed.xz += vec2( .8, .3 ) * bg * .1 * art.z; vArt = art;
      vec3 bo = bodenFarbe( wp.xz, hHell, hDunkel, hA, hB ); vFa = mix( mix( bo, hDunkel, .3 ), mix( hHell, bo, .35 ) * ( 1.08 + .18 * art.w ), art.y * ( .55 + .45 * art.y ) );\n`,
    kopfF: "varying vec3 vFa;varying vec4 vArt;",
    frag: "diffuseColor.rgb = vFa; totalEmissiveRadiance += vFa * sLicht * pow( sGegen( - normalize( vViewPosition ) ), 4. ) * .4 * vArt.y;",
    opt: { side: T.DoubleSide }, oben: true,
  }));
  function grasBueschel(laenge, z, breite) {
    const F = FARBEN[z], n = Math.max(1, Math.round(laenge * breite * (handy ? .85 : 2.2) * F.gras ** .5 * (F.schnee ? .4 : 1) * H.spar())), k = new T.InstancedMesh(grasForm, grasMat(z), n);
    for (let i = 0; i < n; i++) {
      const x = zz(-breite / 2, breite / 2), zp = zz(-laenge / 2, laenge / 2), s = zz(1, 1.5), h = s * F.gras * zz(.8, 1.25) * (.8 + .4 * Math.sin(x * 1.3 + zp * .7));
      k.setMatrixAt(i, mt.compose(pt3.set(x, -.12, zp), qt.setFromAxisAngle(HOCH, Math.random() * 6.283), sk3.set(s, h, s)));
    }
    k.receiveShadow = true; return k;
  }

  // ---------- Wiesenblumen ----------
  const blumenForm = (() => {
    samen = 77; const f = new Form(), h = .34, st = [[-.008, 0], [.008, 0], [-.008, 1], [.008, 1]].map(([x, t]) => f.v([x, h * t, 0], [0, .9, .4], [4, .45 + .3 * t, t * t, .5])); f.i.push(st[0], st[1], st[2], st[2], st[1], st[3]);
    f.blatt([0, .02, 0], [.6, .75, .2], .17, .8, .3, .1, 4); f.blatt([0, .02, 0], [-.6, .75, -.1], .16, .7, .7, .1, 4);
    f.bluete([0, h, 0], [.1, .8, .58], .1, .4, 1, 5); return f.fertig();
  })();
  const blumenMats = [];
  const blumenMat = (z) => blumenMats[z] || (blumenMats[z] = material("blumen", {
    kopfV: PFLANZE_V + "uniform vec3 hHell,hDunkel;", extra: { ...wiesenUni(z), hLeucht: { value: FARBEN[z].leucht || 0 } },
    vert: windV + `transformed.xz += vec2( .8, .3 ) * bg * .06 * art.z; vArt = art; vec3 bl = vec3( 1. );
      #ifdef USE_INSTANCING_COLOR
        bl = instanceColor;
      #endif
      vFa = art.x > 3.5 ? mix( hDunkel, hHell, art.y ) : art.x > 2.5 ? vec3( 1., .7, .18 ) * art.y : bl * art.y;\n`,
    kopfF: "varying vec3 vFa;varying vec4 vArt;uniform float hLeucht;",
    frag: "diffuseColor.rgb = vFa; { float kopf = 1. - step( 3.5, vArt.x ); totalEmissiveRadiance += vFa * sLicht * pow( sGegen( - normalize( vViewPosition ) ), 4. ) * .35 + vFa * kopf * ( .1 + hLeucht * .7 ); }",
    opt: { side: T.DoubleSide }, oben: true,
  }));
  const wiesenFarben = FARBEN.map(F => F.wiese.map(lin));
  function wiesenBlumen(laenge, z, breite) {
    if (ZONEN()[z].rand === "riff") return new T.Group();
    const F = FARBEN[z], gruppen = Math.max(1, Math.round(laenge * breite * (handy ? .07 : .12) * (F.schnee ? .3 : 1) * H.spar())), je = handy ? 6 : 8, n = gruppen * je, k = new T.InstancedMesh(blumenForm, blumenMat(z), n), W = wiesenFarben[z];
    for (let i = 0; i < gruppen; i++) {
      const cx = zz(-breite / 2, breite / 2), cz = zz(-laenge / 2, laenge / 2), farbe = W[Math.floor(Math.random() * W.length)];
      for (let f = 0; f < je; f++) {
        const s = zz(.9, 1.75), w = Math.random() * 7, a = Math.sqrt(Math.random()) * .9;
        k.setMatrixAt(i * je + f, mt.compose(pt3.set(cx + Math.cos(w) * a, -.1, cz + Math.sin(w) * a), qt.setFromEuler(eu.set(zz(-.2, .2), Math.random() * 6.283, zz(-.2, .2))), sk3.set(s, s * zz(.9, 1.4), s))); k.setColorAt(i * je + f, farbe);
      }
    }
    return k;
  }

  // ---------- Wechsel der Welt (Farben überblendet die Farbregie) ----------
  const ziel = { form: new T.Vector4(...FARBEN[0].form), kuppe: 0, schnee: 0 };
  function wechsel(z, sofort) {
    const F = FARBEN[z]; ziel.form.set(...F.form); ziel.kuppe = Math.max(F.kuppe, weihnachten && z !== 7 ? .6 : 0); ziel.schnee = weihnachten && z !== 7 ? (z === 4 ? .5 : 1) : 0; if (sofort) schritt(1e3);
  }
  function schritt(dt) {
    const k = 1 - Math.exp(-dt * .8);
    L.lForm.value.lerp(ziel.form, k); L.lKuppe.value += (ziel.kuppe - L.lKuppe.value) * k; L.gSchnee.value += (ziel.schnee - L.gSchnee.value) * k;
  }

  return { FARBEN, rausch, himmel, wolken, sonnenScheibe, ferne, bodenFlaeche, bodenFolgen, wegFuer, kante, heckeFuer, blumenFuer, grasBueschel, wiesenBlumen, wechsel, schritt };
}

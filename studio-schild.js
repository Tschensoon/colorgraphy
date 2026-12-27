// Schutzschild: Hülle dicht um die Figur, in der Mitte klar, am Rand hell, mit ziehenden Lichtschleiern. Treffer laufen als Welle darüber.
export function schild(T, STIL) {
  const U = { uZeit: STIL.U.sZeit, sAusgabe: STIL.U.sAusgabe, uNacht: STIL.U.sNacht, uAn: { value: 0 }, uAus: { value: 0 }, uRest: { value: 1 }, uTreffer: { value: new T.Vector4(0, 0, 1, 9) }, uBoden: { value: 1 } };
  const mat = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */`uniform float uZeit;uniform vec4 uTreffer;varying vec3 vN,vP,vO;
void main(){vO=normalize(position);float w=.014*sin(vO.y*7.+uZeit*3.1)+.012*sin(vO.x*8.-uZeit*2.3+vO.z*5.),ab=acos(clamp(dot(vO,uTreffer.xyz),-1.,1.))-uTreffer.w*5.5;
 w-=.10*exp(-ab*ab*9.)*max(1.-uTreffer.w*1.6,0.);
 vec4 mv=modelViewMatrix*vec4(position*(1.+w),1.);vN=normalMatrix*normal;vP=mv.xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: /* glsl */`uniform float uZeit,uAn,uAus,uRest,uBoden,uNacht;uniform vec4 uTreffer;varying vec3 vN,vP,vO;
void main(){vec3 n=normalize(vN),v=normalize(-vP);float k=1.-abs(dot(n,v)),t=uZeit;
 float s1=sin(vO.y*6.+sin(vO.x*4.+t*.9)*1.6+t*1.3),s2=sin(vO.x*7.-vO.z*5.+sin(vO.y*5.-t)*1.4-t*.8);
 float schleier=smoothstep(.45,1.,s1*.6+s2*.5);                                   // Lichtfäden, nur zum Rand hin
 float rand=k*k*k,saum=smoothstep(.80,.97,k);
 vec3 blau=vec3(.30,.70,1.),rosa=vec3(1.,.62,.86),gold=vec3(1.,.90,.62);
 vec3 c=mix(blau,rosa,.5+.5*sin(vO.y*2.6+vO.x*2.+t*.7));c=mix(c,gold,smoothstep(.2,.95,vO.y)*.65);c=mix(c,vec3(1.),saum*.6);
 float a=rand*.85+saum*.75+k*k*.16+schleier*.55*smoothstep(.2,.7,k);
 float gl=pow(max(dot(reflect(-v,n),normalize(vec3(-.55,.75,.45))),0.),70.);a+=gl*.65;c=mix(c,vec3(1.),gl);
 float unten=1.-smoothstep(-.86,-.74,vO.y);a*=mix(1.,1.-unten,uBoden);                 // am Boden offen, mit hellem Saum
 a+=uBoden*.75*exp(-pow((vO.y+.74)*16.,2.))*(.35+.65*k);
 float ab=acos(clamp(dot(vO,uTreffer.xyz),-1.,1.))-uTreffer.w*5.5,leb=max(1.-uTreffer.w*1.6,0.),w=exp(-ab*ab*26.)*leb+exp(-(ab+.38)*(ab+.38)*50.)*leb*.6;
 a+=w*1.1+leb*leb*.22;c=mix(c,vec3(1.,.97,.86),clamp(w,0.,1.));
 float y=vO.y*.5+.5,h=uAn*1.25-y,auf=smoothstep(0.,.10,h),kante=exp(-h*h*160.)*(1.-smoothstep(.9,1.,uAn));a=a*auf+kante*.8;   // wächst von den Füßen nach oben
 float weg=smoothstep(uAus*1.3-.25,uAus*1.3,.5+.25*s1+.25*s2);a*=mix(1.,weg,step(.001,uAus))*(1.-uAus);
 a*=1.-.5*(1.-uRest)*(.5+.5*sin(t*13.));a=clamp(a,0.,.92);
 #ifndef TONE_MAPPING
  if(sAusgabe<.5)c=pow(c,vec3(2.2))*1.2;
 #endif
 gl_FragColor=vec4(c*a*(1.+.25*saum),a*mix(.62,.4,uNacht));}` });
  const netz = new T.Mesh(new T.SphereGeometry(1.35, 36, 24), mat); netz.position.y = 1.15; netz.visible = false; netz.renderOrder = 5;
  const r = new T.Vector3(); let aus = 0;
  // rest: Sekunden, die der Schutz noch hält (0 = aus)
  netz.userData.schritt = (dt, rest) => {
    const an = rest > 0; U.uTreffer.value.w += dt;
    if (an) { if (!netz.visible || aus) U.uAn.value = aus ? 1 : 0; aus = 0; netz.visible = true; U.uAn.value = Math.min(1, U.uAn.value + dt / .34); }
    else if (netz.visible) { aus = Math.min(1, aus + dt / .4); if (aus >= 1) { netz.visible = false; aus = 0; } }
    U.uAus.value = aus; U.uRest.value += ((an ? Math.min(1, rest / 1.6) : 1) - U.uRest.value) * Math.min(1, dt * 8);
  };
  netz.userData.treffer = (x, y, z) => { netz.updateWorldMatrix(true, false); r.set(x, y, z); netz.worldToLocal(r).normalize(); U.uTreffer.value.set(r.x, r.y, r.z, 0); };   // Ort in der Welt
  netz.userData.boden = (an) => { U.uBoden.value = an ? 1 : 0; };
  return netz;
}

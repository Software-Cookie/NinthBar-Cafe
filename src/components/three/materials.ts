import * as THREE from "three";

const NOISE = /* glsl */ `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
`;

/** The surface of a drink: crema, then a rosetta that blooms as uArt goes from 0 to 1. */
export function coffeeSurfaceMaterial(base = "#3a1c0c", crema = "#a8703a") {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uArt: { value: 0 },
      uBase: { value: new THREE.Color(base) },
      uCrema: { value: new THREE.Color(crema) },
      uMilk: { value: new THREE.Color("#f6ead6") },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform float uTime, uArt; uniform vec3 uBase, uCrema, uMilk;
      ${NOISE}
      void main(){
        vec2 p = vUv; float r = length(p);
        float a = atan(p.y,p.x) + r*2.2 + uTime*.05;
        vec2 q = vec2(cos(a),sin(a))*r;
        float marble = fbm(q*3.2 + uTime*.04);
        vec3 col = mix(uBase, uCrema, smoothstep(.22,.74,marble + r*.34));
        col += .05*smoothstep(.45,.9,fbm(p*14.));

        // Rosetta: stacked chevrons inside a heart-shaped leaf.
        float grow = smoothstep(0.,1.,uArt);
        vec2 l = p; l.y += .08; l /= max(.001, mix(.25,1.,grow));
        l.x += sin(l.y*2.4)*.035;
        float w = .62*sqrt(max(0.,1.-pow((l.y+.04)/.76,2.)))*(1.-.42*smoothstep(-.1,.72,l.y));
        float leaf = smoothstep(w, w-.09, abs(l.x)) * smoothstep(-.76,-.62,l.y) * smoothstep(.74,.6,l.y);
        float wob = (fbm(l*5.+3.)-.5)*.09;
        float chev = smoothstep(-.42,.62, sin((l.y + abs(l.x)*1.05 - l.x*l.x*.9 + wob)*19.));
        float stem = smoothstep(.03,.006,abs(l.x+wob*.3)) * smoothstep(.84,.72,l.y) * smoothstep(-.86,-.72,l.y);
        float art = max(leaf*chev, stem) * smoothstep(.05,.45,uArt);
        float halo = smoothstep(.98,.72,r) * smoothstep(.1,.8,uArt) * .24;
        col = mix(col, uMilk*.82, halo*(.6+.4*marble));
        col = mix(col, uMilk, art*.92);

        // Rim darkening and a soft window highlight.
        col *= mix(1.,.55,smoothstep(.72,1.,r));
        col += vec3(1.,.86,.66)*.2*smoothstep(.24,.0,length(p-vec2(-.34,.42)))*(.6+.4*noise(p*9.+uTime*.2));
        gl_FragColor = vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
}

/** A falling stream: wobbles with height and carries a bright moving specular band. */
export function streamMaterial(color: string, glow = "#f0b667") {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uGlow: { value: new THREE.Color(glow) }, uAmp: { value: 0.035 } },
    transparent: true,
    vertexShader: /* glsl */ `
      varying vec3 vN, vV; varying float vY; uniform float uTime, uAmp;
      void main(){
        vec3 p = position; vY = -p.y;
        float neck = mix(1.25,.72,smoothstep(0.,.5,vY));
        float ripple = 1. + .12*sin(vY*26. - uTime*3.4);
        p.xz *= neck*ripple;
        vec4 mv = modelMatrix*vec4(p,1.);
        mv.x += sin(vY*7. - uTime*1.6)*uAmp*vY;
        mv.z += cos(vY*5. - uTime*1.2)*uAmp*vY*.7;
        vec4 v = viewMatrix*mv;
        vN = normalize(normalMatrix*normal); vV = normalize(-v.xyz);
        gl_Position = projectionMatrix*v;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vN, vV; varying float vY; uniform vec3 uColor, uGlow; uniform float uTime;
      void main(){
        float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2);
        float band = smoothstep(.75,1.,sin(vY*18.-uTime*4.)*.5+.5);
        vec3 c = mix(uColor, uGlow, f*.85) + uGlow*band*.14;
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
}

/** Rising steam on a camera-facing plane. */
export function steamMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0.5 }, uSeed: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform float uTime, uOpacity, uSeed;
      ${NOISE}
      void main(){
        vec2 p = vUv; float t = uTime*.13 + uSeed;
        p.x += (fbm(vec2(p.y*2.2 - t*1.5, uSeed))-.5)*.62*p.y;
        float column = smoothstep(.34+p.y*.16,.0,abs(p.x-.5));
        float wisps = fbm(vec2(p.x*4.6+uSeed, p.y*2.5 - t*3.));
        wisps = smoothstep(.42,.82,wisps);
        float fade = smoothstep(0.,.16,vUv.y)*smoothstep(1.,.42,vUv.y);
        gl_FragColor = vec4(vec3(1.,.9,.78), column*wisps*fade*uOpacity);
      }`,
  });
}

/** Glossy caramel that appears to flow along the ribbon. */
export function caramelMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uReveal: { value: 1 }, uOpacity: { value: 1 } },
    transparent: true,
    vertexShader: `varying vec3 vN,vV; varying vec2 vUv; void main(){ vUv=uv; vec4 v=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-v.xyz); gl_Position=projectionMatrix*v; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vN,vV; varying vec2 vUv; uniform float uTime,uReveal,uOpacity;
      ${NOISE}
      void main(){
        if(vUv.x>uReveal) discard;
        vec3 n=normalize(vN), v=normalize(vV);
        float flow=fbm(vec2(vUv.x*26.-uTime*.32, vUv.y*3.));
        float d=max(dot(n,normalize(vec3(-.4,.8,.5))),0.);
        vec3 c=mix(vec3(.30,.11,.025),vec3(.86,.47,.13),d*.8+flow*.3);
        float s=pow(max(dot(reflect(-normalize(vec3(-.4,.8,.5)),n),v),0.),46.);
        float f=pow(1.-max(dot(n,v),0.),3.);
        c+=vec3(1.,.82,.55)*(s*1.1+f*.34);
        gl_FragColor=vec4(c,uOpacity);
        #include <colorspace_fragment>
      }`,
  });
}

/** Coffee in a glass, with milk or caramel clouding down through it as uMix rises. */
export function glassLiquidMaterial(base: string, swirl: string, foam?: string) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uFill: { value: 1 }, uMix: { value: 1 },
      uBase: { value: new THREE.Color(base) }, uSwirl: { value: new THREE.Color(swirl) },
      uFoam: { value: new THREE.Color(foam ?? base) }, uFoamOn: { value: foam ? 1 : 0 },
    },
    side: THREE.DoubleSide,
    vertexShader: `varying vec3 vP,vN,vV; void main(){ vP=position; vec4 v=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-v.xyz); gl_Position=projectionMatrix*v; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vP,vN,vV; uniform float uTime,uFill,uMix,uFoamOn; uniform vec3 uBase,uSwirl,uFoam;
      ${NOISE}
      void main(){
        float y=vP.y; if(y>uFill) discard;
        float a=atan(vP.z,vP.x);
        vec2 q=vec2(a*1.25+y*3.4+uTime*.09, y*3.6-uTime*.12);
        float n=fbm(q+fbm(q*1.7+uTime*.05)*1.2);
        // Clouds sink from the surface: depth is 0 at the top of the drink, 1 at the bottom.
        float depth=(uFill-y)/max(uFill,.01);
        float edge=uMix*1.35;
        float front=smoothstep(edge,edge-.28,depth+(n-.5)*.45);
        float cloud=smoothstep(.42,.8,n)*front;
        vec3 tint=mix(uBase,uSwirl,.42)*vec3(1.2,.92,.62);
        vec3 c=mix(uBase,tint,smoothstep(0.,.55,cloud));
        c=mix(c,uSwirl,smoothstep(.6,1.,cloud));
        c*=.72+.42*smoothstep(0.,1.,y);
        if(uFoamOn>.5){ float foam=smoothstep(uFill-.17,uFill-.13,y+(n-.5)*.05); c=mix(c,uFoam,foam); }
        float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.4);
        c+=vec3(1.,.74,.42)*f*.28;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
}

/** Full-screen backdrop that moves through the film's colour script. */
export function backdropMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uA: { value: new THREE.Color("#2a170d") }, uB: { value: new THREE.Color("#0c0603") },
      uGlow: { value: new THREE.Vector2(0, 0.1) }, uMouse: { value: new THREE.Vector2() },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,1.,1.); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform float uTime; uniform vec3 uA,uB; uniform vec2 uGlow,uMouse;
      ${NOISE}
      void main(){
        vec2 p=vUv*2.-1.;
        float d=length((p-uGlow-uMouse*.06)*vec2(.72,1.));
        float smoke=fbm(p*1.5+vec2(uTime*.018,-uTime*.03));
        vec3 c=mix(uA,uB,smoothstep(.06,1.28,d+(smoke-.5)*.34));
        c+=(hash(vUv*vec2(1920.,1080.)+fract(uTime))-.5)*.012;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
}

/** The café photograph, with vignette, a slow light drift and pointer parallax. */
export function interiorMaterial(map: THREE.Texture) {
  return new THREE.ShaderMaterial({
    uniforms: { uMap: { value: map }, uOpacity: { value: 0 }, uTime: { value: 0 }, uMouse: { value: new THREE.Vector2() }, uZoom: { value: 1 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform sampler2D uMap; uniform float uOpacity,uTime,uZoom; uniform vec2 uMouse;
      void main(){
        vec2 uv=(vUv-.5)/uZoom+.5+uMouse*.012;
        vec3 c=texture2D(uMap,uv).rgb;
        float v=smoothstep(1.05,.25,length((vUv-.5)*vec2(1.5,1.8)));
        c*=.32+.82*v;
        c*=vec3(1.06,.97,.86);
        c+=vec3(.22,.12,.04)*.05*(1.+sin(uTime*.6));
        gl_FragColor=vec4(c,uOpacity);
        #include <colorspace_fragment>
      }`,
  });
}

/** Soft round points for dust and coffee grounds. */
export function pointsMaterial(color: string, size: number, additive = false) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uSize: { value: size }, uOpacity: { value: 1 }, uPx: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: `attribute float aSize; uniform float uSize,uPx; void main(){ vec4 v=modelViewMatrix*vec4(position,1.); gl_PointSize=uSize*aSize*uPx/max(.2,-v.z); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity;
    void main(){
      float d=length(gl_PointCoord-.5); if(d>.5) discard;
      gl_FragColor=vec4(uColor,smoothstep(.5,.18,d)*uOpacity);
      #include <colorspace_fragment>
    }`,
  });
}

/** Warm studio lighting baked to an environment map, so no HDR file has to be downloaded. */
export function studioEnvironment(gl: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#120905");
  const panel = (color: string, intensity: number, w: number, h: number, pos: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  panel("#ffe2bb", 9, 5, 7, [-7, 4, 5]);
  panel("#ffd6a3", 3, 3, 8, [8, 1, 2]);
  panel("#fff1dc", 5, 8, 3, [0, 9, 1]);
  panel("#a8682e", 0.8, 12, 3, [0, -6, 3]);
  panel("#ffd9a8", 2.2, 2, 6, [2, 2, -9]);
  const pmrem = new THREE.PMREMGenerator(gl);
  const rt = pmrem.fromScene(scene, 0.035);
  pmrem.dispose();
  scene.traverse((o) => {
    if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
  });
  return rt;
}

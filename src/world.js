// The land: height, water, plants, door sites, sky and weather. All of it reads the gloom map, which follows the open doors.
"use strict";
(() => {
  const T = THREE, SIZE = 2304, HALF = SIZE / 2, N = 576, CELL = SIZE / N, S = G.smooth;
  const W = (G.world = { SIZE, time: 0.33, wet: 0, bolt: 0 });
  const scene = (W.scene = new T.Scene());
  const hs = new Float32Array((N + 1) * (N + 1));

  // ---- Height ----
  const riverX = (z) => 120 + Math.sin(z * 0.008) * 70 + Math.sin(z * 0.021) * 22;
  const raw = (x, z) => {
    const fbm = G.fbm, edge = Math.hypot(x, z) / HALF + fbm(x * 0.003 + 10, z * 0.003) * 0.13, isle = 1 - S(0.74, 0.98, edge);
    let h = 9 + fbm(x * 0.004, z * 0.004) * 15 + fbm(x * 0.016, z * 0.016) * 3;
    const mt = 1 - S(-430, -190, z + fbm(x * 0.006, 4) * 80), ridge = 1 - Math.abs(G.noise(x * 0.0047 + 3, z * 0.0047));
    h += mt * (Math.pow(ridge, 2.2) * 105 + fbm(x * 0.013, z * 0.013) * 22 - 12);
    const ms = (1 - S(-430, -250, x)) * (1 - mt), m = fbm(x * 0.0062 + 50, z * 0.0062);
    h += ms * (S(0.0, 0.07, m) * 24 + S(0.24, 0.31, m) * 26 + 3);
    h -= S(150, 330, x) * S(130, 280, z) * (9 + fbm(x * 0.01, z * 0.01) * 16);
    for (const q of G.REGIONS) {
      const d = Math.hypot(x - q.x, z - q.z) + fbm(x * 0.007 + 5, z * 0.007, 3) * 70; if (d > q.r) continue; const w = 1 - S(q.r * 0.62, q.r, d), n = fbm(x * 0.009 + 20, z * 0.009, 3); let v;
      if (q.id === "glass") v = 15 + n * 12 + S(0.05, 0.12, n) * 6; else if (q.id === "caps") v = 9 + n * 13; else if (q.id === "dunes") v = 9 + Math.pow(1 - Math.abs(G.noise(x * 0.011 + z * 0.004, z * 0.017)), 2) * 11 + n * 4; else if (q.id === "bloom") v = 16 + n * 20; else if (q.id === "ash") v = 6 + (S(-0.05, 0.03, n) + S(0.16, 0.24, n) + S(0.34, 0.42, n)) * 4.5 + n * 3; else v = 20 + (S(-0.12, -0.05, n) + S(0.12, 0.19, n)) * 6 + n * 5;
      h = G.lerp(h, v, w);
    }
    h = Math.max(h, 2.2 - S(150, 330, x) * S(130, 280, z) * 20);
    h = G.lerp(h, -4.5, (1 - S(9, 58, Math.abs(x - riverX(z)))) * S(-400, -290, z) * (1 - S(560, 640, z)));
    const c = Math.hypot(x - G.FINAL.x, z - G.FINAL.z);
    if (c < 110) h = G.lerp(h, c < 36 ? 8 : c < 58 ? 8 + S(36, 58, c) * 17 : 25 - S(58, 110, c) * 14, 1 - S(80, 110, c));
    return G.lerp(-24, h, isle);
  };
  const pads = [...G.DOORS.map((d) => ({ ...d, r: 15, b: 34 })), ...G.RUINS.map((v) => ({ ...v, r: 30, b: 62 })), ...G.REGIONS.map((q) => ({ ...q.spot })), ...G.TOWERS.map(([x, z]) => ({ x, z, r: 9, b: 24 }))];
  for (const p of pads) { let s = 0; for (let i = 0; i < 8; i++) s += raw(p.x + Math.cos(i) * 10, p.z + Math.sin(i) * 10); p.h = Math.max(4, s / 8); }
  G.DOORS.forEach((d, i) => (d.y = pads[i].h)); G.RUINS.forEach((v, i) => (v.y = pads[i + G.DOORS.length].h));
  for (let k = 0; k <= N; k++) for (let i = 0; i <= N; i++) {
    const x = i * CELL - HALF, z = k * CELL - HALF; let h = raw(x, z);
    for (const p of pads) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.b) h = G.lerp(p.h, h, S(p.r, p.b, d)); }
    hs[k * (N + 1) + i] = h;
  }
  const at = (i, k) => hs[G.clamp(k, 0, N) * (N + 1) + G.clamp(i, 0, N)];
  const ground = (W.ground = (x, z) => {
    const u = (x + HALF) / CELL, v = (z + HALF) / CELL, i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k;
    const h10 = at(i + 1, k), h01 = at(i, k + 1);
    if (a + b < 1) { const h = at(i, k); return h + (h10 - h) * a + (h01 - h) * b; }
    const h = at(i + 1, k + 1); return h + (h01 - h) * (1 - a) + (h10 - h) * (1 - b);
  });
  const slope = (W.slope = (x, z) => ({ x: (ground(x + 1, z) - ground(x - 1, z)) / 2, z: (ground(x, z + 1) - ground(x, z - 1)) / 2 }));
  const steep = (x, z) => { const s = slope(x, z); return Math.hypot(s.x, s.z); };
  const sp = (W.space = G.makeSpace({ name: "land", outside: true, scene, ground, killY: -80, water: () => 0, normal: (x, z) => { const s = slope(x, z); return G.v3(-s.x, 1, -s.z).normalize(); } }));

  // ---- Gloom: 1 near an open door, 0 where all is well ----
  const GN = 64, gloom = new Float32Array(GN * GN).fill(0.6), aim = new Float32Array(GN * GN).fill(0.6), gTex = new T.DataTexture(new Uint8Array(GN * GN), GN, GN, T.RedFormat);
  gTex.minFilter = gTex.magFilter = T.LinearFilter;
  W.retarget = () => {
    const shut = G.DOORS.filter((d) => d.state === "sealed").length / G.DOORS.length, open = G.DOORS.filter((d) => d.state === "open"), end = G.story?.final === "open" ? 0.92 : 0;
    for (let k = 0; k < GN; k++) for (let i = 0; i < GN; i++) {
      const x = ((i + 0.5) / GN) * SIZE - HALF, z = ((k + 0.5) / GN) * SIZE - HALF; let g = 0.34 * (1 - shut);
      for (const d of open) g = Math.max(g, 0.96 * (1 - S(70, 330, Math.hypot(x - d.x, z - d.z))));
      aim[k * GN + i] = Math.max(g, end * (1 - S(300, 900, Math.hypot(x - G.FINAL.x, z - G.FINAL.z))));
    }
  };
  W.settle = () => { gloom.set(aim); };
  W.gloomAt = (x, z) => {
    const u = G.clamp(((x + HALF) / SIZE) * GN - 0.5, 0, GN - 1.001), v = G.clamp(((z + HALF) / SIZE) * GN - 0.5, 0, GN - 1.001), i = u | 0, k = v | 0, a = u - i, b = v - k, g = (p, q) => gloom[q * GN + p];
    return G.lerp(G.lerp(g(i, k), g(i + 1, k), a), G.lerp(g(i, k + 1), g(i + 1, k + 1), a), b);
  };

  // ---- What the shaders share ----
  const hTex = new T.DataTexture(new Uint16Array(hs.length), N + 1, N + 1, T.RedFormat, T.HalfFloatType); for (let i = 0; i < hs.length; i++) hTex.image.data[i] = T.DataUtils.toHalfFloat(hs[i]);
  hTex.minFilter = hTex.magFilter = T.LinearFilter; hTex.needsUpdate = true;
  const mask = new Uint8Array((N + 1) * (N + 1)), mTex = new T.DataTexture(mask, N + 1, N + 1, T.RedFormat); mTex.minFilter = mTex.magFilter = T.LinearFilter; mTex.unpackAlignment = 1;
  const U = (W.U = { uGloom: { value: gTex }, uHeight: { value: hTex }, uMask: { value: mTex }, uTime: { value: 0 }, uBlast: { value: new T.Vector4(0, 0, 1, 0) }, uMap: { value: 0 }, uCenter: { value: G.v3() }, uR: { value: 62 }, uFog: { value: new T.Color() }, uFogD: { value: 0.002 }, uLight: { value: new T.Color() }, uSun: { value: G.v3(0, 1, 0) }, uSunC: { value: new T.Color() }, uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uG: { value: 0 }, uNight: { value: 0 } });
  const GLSL = `uniform sampler2D uGloom, uHeight, uMask; uniform float uTime, uMap;
    vec2 wuv(vec2 p){ return p/${SIZE.toFixed(1)}+.5; } vec2 huv(vec2 p){ return ((p+${HALF.toFixed(1)})/${CELL.toFixed(1)}+.5)/${(N + 1).toFixed(1)}; }
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }\n`;
  W.GLSL = GLSL;
  // Flattens the grass round a blow
  W.blast = (p, r) => { if (G.space?.outside) U.uBlast.value.set(p.x, p.z, r, 1); };
  // Shadows of clouds going over
  const CLOUD = "float cloud(vec2 p){ float n=vn(p*.011+uTime*.05)*.65+vn(p*.027-uTime*.03)*.35; return mix(1.,.66,smoothstep(.5,.72,n)); }\n";

  // ---- Ground ----
  const col = new T.Color(), C2 = (h) => new T.Color(h), P = { grass: C2(0x6da544), grass2: C2(0x8fbb4e), dry: C2(0xb9ad5a), sand: C2(0xe2cf96), rock: C2(0x8b8783), red: C2(0xb8693f), red2: C2(0xcf8a55), snow: C2(0xf1f6fb), bed: C2(0x5f7a72), path: C2(0xb79a6b), ash: C2(0x5d5560), moss: C2(0x4f8a3d) };
  const C3 = new T.Color(), C4 = new T.Color();
  const paint = (x, z, h, s) => {
    const n = G.fbm(x * 0.02, z * 0.02, 3), mt = 1 - S(-400, -220, z + n * 50), ms = (1 - S(-400, -260, x + n * 40)) * (1 - mt), fw = S(200, 330, x) * (1 - S(120, 220, z)) * (1 - mt);
    col.copy(P.grass).lerp(P.grass2, G.clamp(n + 0.5)); col.lerp(P.moss, fw * 0.7); col.lerp(P.dry, ms * 0.85);
    col.lerp(P.snow, mt * S(26, 48, h + n * 12));
    const rock = S(0.72, 1.05, s); if (rock) col.lerp(ms > 0.4 ? (Math.sin(h * 0.9) > 0 ? P.red : P.red2) : P.rock, rock);
    col.lerp(P.sand, 1 - S(0.8, 2.4, h)); if (h < -0.5) col.lerp(P.bed, S(0.5, 4, -h));
    let reg = null, rk = 0; for (const q of G.REGIONS) { const k = 1 - S(q.r * 0.7, q.r * 0.95, Math.hypot(x - q.x, z - q.z) + n * 60); if (k > rk) { rk = k; reg = q; } } if (reg && h > 0.8) { C3.set(reg.ground).lerp(C4.set(reg.ground2), G.clamp(n * 1.6 + 0.5)); if (reg.id === "ash") C3.lerp(C4.set(0xff5a1e), S(0.035, 0.0, Math.abs(G.noise(x * 0.03, z * 0.03))) * 0.85); if (rock) C3.multiplyScalar(1 - rock * 0.3); col.lerp(C3, rk); }
    for (const v of G.RUINS) col.lerp(P.path, (1 - S(13, 24, Math.hypot(x - v.x, z - v.z) + n * 9)) * 0.7);
    for (const d of G.DOORS) col.lerp(P.rock, (1 - S(7, 13, Math.hypot(x - d.x, z - d.z) + n * 4)) * 0.7);
    col.lerp(P.ash, 1 - S(26, 46, Math.hypot(x - G.FINAL.x, z - G.FINAL.z) + n * 8));
    let bare = 1; for (const v of G.RUINS) bare *= S(14, 23, Math.hypot(x - v.x, z - v.z) + n * 7); for (const d of G.DOORS) bare *= S(6, 12, Math.hypot(x - d.x, z - d.z) + n * 3); bare *= S(30, 46, Math.hypot(x - G.FINAL.x, z - G.FINAL.z));
    return { grass: bare * G.lerp(G.clamp((1 - rock) * S(1.6, 3, h) * (1 - mt * S(20, 40, h)) * (1 - ms * 0.45)), reg ? reg.grass * (1 - rock) * S(1.6, 3, h) : 0, rk) };
  };
  const pic = document.createElement("canvas"); pic.width = pic.height = N; const pctx = pic.getContext("2d"), img = pctx.createImageData(N, N);
  const groundMat = new T.MeshLambertMaterial({ vertexColors: true });
  groundMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; varying vec3 vWN;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWP=position; vWN=normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; varying vec3 vWN;\n" + GLSL + CLOUD).replace("#include <color_fragment>", `#include <color_fragment>
      float gl=texture2D(uGloom,wuv(vWP.xz)).r; float n1=vn(vWP.xz*.9)*.5+vn(vWP.xz*3.7)*.3+vn(vWP.xz*13.)*.2; float up=normalize(vWN).y;
      float st=smoothstep(.82,.62,up); float lay=vn(vec2(vWP.y*1.6+n1*1.5,(vWP.x+vWP.z)*.08));
      diffuseColor.rgb*=mix(.5+.42*n1,.5+.6*lay,st);
      // Close to, there's grain, tufts and small stones in it
      float gd=length(vViewPosition), nr=clamp(1.25-gd*.03,0.,1.); if(nr>0.&&uMap<.5){ float f1=vn(vWP.xz*28.), f2=vn(vWP.xz*61.+4.), f3=vn(vWP.xz*6.3+9.); diffuseColor.rgb*=1.+nr*((f1-.5)*.34+(f2-.5)*.24+(f3-.5)*.22); vec2 pc=floor(vWP.xz*2.3), pf=fract(vWP.xz*2.3)-.5; float ph=hash(pc+3.); vec2 po=(vec2(hash(pc+7.),hash(pc+13.))-.5)*.6; float pr=.05+.13*hash(pc+21.), pd=length((pf-po)*vec2(1.,1.3))+(f1-.5)*.05; float peb=step(.8,ph)*(1.-st)*smoothstep(pr,pr*.75,pd)*nr; diffuseColor.rgb*=1.-.4*nr*step(.8,ph)*(1.-st)*smoothstep(pr*1.7,pr,pd)*(1.-peb); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.33,.3)*(.75+.5*f1+.5*(po.y-pf.y)/pr*.5),peb*.85); }
      float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1)); vec3 ash=mix(vec3(lum),vec3(.62,.5,.78)*lum,.7)*.82; float gg=smoothstep(.2,.85,gl+(n1-.5)*.35);
      diffuseColor.rgb=mix(diffuseColor.rgb,ash*1.15,gg*.72); if(uMap<.5) diffuseColor.rgb*=cloud(vWP.xz);
      if(uMap>.5){ float c=abs(fract(vWP.y/8.+.4)-.5); float w=fwidth(vWP.y/8.)*1.2; diffuseColor.rgb=mix(diffuseColor.rgb*.75,diffuseColor.rgb,smoothstep(0.,w,.5-c)); }`);
  };
  {
    const M = 48, cn = N / M;
    for (let cz = 0; cz < cn; cz++) for (let cx = 0; cx < cn; cx++) {
      const pos = [], nor = [], cc = [], idx = []; let top = -99;
      for (let k = 0; k <= M; k++) for (let i = 0; i <= M; i++) {
        const gi = cx * M + i, gk = cz * M + k, x = gi * CELL - HALF, z = gk * CELL - HALF, h = at(gi, gk), sx = (at(gi + 1, gk) - at(gi - 1, gk)) / (2 * CELL), sz = (at(gi, gk + 1) - at(gi, gk - 1)) / (2 * CELL), l = Math.hypot(sx, 1, sz);
        top = Math.max(top, h); pos.push(x, h, z); nor.push(-sx / l, 1 / l, -sz / l);
        const g = paint(x, z, h, Math.hypot(sx, sz)); cc.push(col.r, col.g, col.b); mask[gk * (N + 1) + gi] = g.grass * 255;
        if (gi < N && gk < N) { const o = (gk * N + gi) * 4, sh = G.clamp(1 + (sx + sz) * -0.55, 0.55, 1.35), c3 = col.clone().convertLinearToSRGB(); if (h < 0) c3.setRGB(0.2, 0.45 + Math.max(-0.2, h * 0.02), 0.62 + Math.max(-0.2, h * 0.015)); img.data[o] = c3.r * 255 * (h < 0 ? 1 : sh); img.data[o + 1] = c3.g * 255 * (h < 0 ? 1 : sh); img.data[o + 2] = c3.b * 255 * (h < 0 ? 1 : sh); img.data[o + 3] = 255; }
        if (i < M && k < M) { const a = k * (M + 1) + i, b = a + 1, c = a + M + 1, d = c + 1; idx.push(a, c, b, c, d, b); }
      }
      if (top < -22) continue;
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new T.Float32BufferAttribute(cc, 3)); g.setIndex(idx);
      const m = new T.Mesh(g, groundMat); m.receiveShadow = true; m.castShadow = top > 20; scene.add(m);
    }
    pctx.putImageData(img, 0, 0); W.picture = pic; mTex.needsUpdate = true;
  }

  // ---- Water ----
  const waterMat = new T.ShaderMaterial({
    uniforms: U, transparent: true, side: T.DoubleSide, vertexShader: "varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }",
    fragmentShader: GLSL + `varying vec3 vP; uniform vec3 uFog,uSun,uSunC,uHor,uLight; uniform float uFogD;
      void main(){ vec2 h=huv(vP.xz); float inside=step(0.,h.x)*step(h.x,1.)*step(0.,h.y)*step(h.y,1.); float d=mix(24.,-texture2D(uHeight,h).r,inside); float gl=texture2D(uGloom,wuv(vP.xz)).r;
      float t=uTime; vec2 p=vP.xz; float a=vn(p*.35+t*.35)+vn(p*.9-t*.5)*.5; float b=vn(p.yx*.35-t*.3+9.)+vn(p.yx*.9+t*.45)*.5; vec3 n=normalize(vec3((a-.75)*.5,1.,(b-.75)*.5));
      vec3 v=normalize(cameraPosition-vP); float f=pow(clamp(1.-abs(dot(v,n)),0.,1.),3.);
      vec3 c=mix(vec3(.16,.62,.62),vec3(.02,.17,.32),smoothstep(0.,9.,d)); c=mix(c,vec3(.09,.07,.14),gl*.65); c*=uLight*.7; c=mix(c,uHor,f*.6);
      c+=uSunC*pow(max(0.,dot(reflect(-v,n),uSun)),140.)*1.3;
      float foam=smoothstep(.9,.0,d+sin(t*1.1+vn(p*.3)*7.)*.25+vn(p*1.7+t*.3)*.5); c=mix(c,vec3(.95)*uLight*.55,foam*.75);
      float fd=length(cameraPosition-vP)*uFogD; if(uMap<.5) c=mix(uFog,c,exp(-fd*fd)); else { c=mix(vec3(.05,.2,.33),vec3(.12,.42,.5),1.-smoothstep(0.,14.,d)); float md=length(cameraPosition-vP)/3400.; c=mix(c,uHor,(1.-exp(-md*md*md))); }
      gl_FragColor=vec4(c,max(mix(.62,.95,smoothstep(0.,6.,d)),smoothstep(6.,10.,d))); 
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  const water = new T.Mesh(new T.PlaneGeometry(14000, 14000), waterMat); water.rotation.x = -Math.PI / 2; scene.add(water);

  // ---- Grass: one patch that follows you, planted by the shader ----
  const makeGrass = (count) => {
    const g = new T.InstancedBufferGeometry(), v = [], tip = [];
    for (const [a, o] of [[0, 0], [2.1, 0.1], [4.2, -0.09]]) { const c = Math.cos(a), s = Math.sin(a); v.push(-0.034 * c + o, 0, -0.034 * s, 0.034 * c + o, 0, 0.034 * s, o * 2.2, 0.5, o); tip.push(0, 0, 1); }
    g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.setAttribute("tip", new T.Float32BufferAttribute(tip, 1));
    const o = new Float32Array(count * 4), r = G.rng(5); for (let i = 0; i < o.length; i++) o[i] = r();
    g.setAttribute("seed", new T.InstancedBufferAttribute(o, 4)); g.instanceCount = count; return g;
  };
  const grassMat = new T.ShaderMaterial({
    uniforms: U, side: T.DoubleSide,
    vertexShader: GLSL + CLOUD + `attribute vec4 seed; attribute float tip; uniform vec4 uBlast; uniform vec3 uCenter; uniform float uR; varying vec3 vC; varying float vD;
      void main(){ vec2 p=seed.xy*uR*2.; p=mod(p-uCenter.xz+uR,2.*uR)-uR+uCenter.xz; vec2 hu=huv(p); float h=texture2D(uHeight,hu).r; float m=texture2D(uMask,hu).r; float gl=texture2D(uGloom,wuv(p)).r;
      vec2 q=p-uCenter.xz; float dist=length(q); float patchy=smoothstep(.2,.6,vn(p*.07)); float live=1.-smoothstep(.25,.8,gl);
      float s=step(.35,m)*(.4+.6*m)*smoothstep(uR,uR*.72,dist)*(.55+.7*seed.z)*mix(.45,.8+.6*patchy,live); if(seed.w>mix(.3,1.,live)) s=0.;
      float a=seed.z*6.28; vec3 v=position; v.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*v.xz; v*=vec3(1.3,1.,1.3)*s;
      float w=sin(uTime*1.7+p.x*.16+p.y*.11)*.5+sin(uTime*3.1+p.x*.5)*.2; v.xz+=tip*s*vec2(.22,.12)*(w+.4);
      float near=smoothstep(1.1,.2,dist)*step(abs(uCenter.y-h),1.); v.xz+=normalize(q+.001)*tip*near*.45; v.y*=1.-near*.55; vec2 bq=p-uBlast.xy; float bl=length(bq); float bk=uBlast.w*smoothstep(uBlast.z,uBlast.z*.55,bl)*step(.02,s); v.xz+=bq/(bl+.01)*tip*bk*.95; v.y*=1.-bk*.72;
      vec3 lush=mix(vec3(.05,.17,.025),vec3(.17,.33,.05),patchy*.6+seed.w*.3); lush=mix(lush,vec3(.36,.31,.09),step(p.x,-330.)*.6); lush=mix(lush,mix(vec3(.32,.34,.1),vec3(.62,.26,.36),step(.45,seed.w)),smoothstep(300.,220.,distance(p,vec2(-560.,600.)))*.8); lush=mix(lush,mix(vec3(.02,.2,.16),vec3(.08,.42,.3),seed.w),smoothstep(300.,220.,distance(p,vec2(650.,390.)))*.8); vec3 dead=vec3(.1,.085,.12);
      vec3 c=mix(dead,lush,live); float fl=step(.965,seed.w)*step(.5,live); vec3 fc=seed.z<.33?vec3(1.,.85,.25):(seed.z<.66?vec3(1.,.95,.95):vec3(.95,.45,.65)); 
      vC=mix(c*.5,mix(c*1.5,fc,fl),tip)*cloud(p); vD=length(cameraPosition-vec3(p.x,h,p.y)); gl_Position=projectionMatrix*viewMatrix*vec4(p.x+v.x,h+v.y-.03,p.y+v.z,1.); }`,
    fragmentShader: `uniform vec3 uFog,uLight; uniform float uFogD; varying vec3 vC; varying float vD; void main(){ float f=vD*uFogD; gl_FragColor=vec4(mix(uFog,vC*uLight*.62,exp(-f*f)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  const grass = new T.Mesh(makeGrass(1), grassMat); grass.frustumCulled = false; scene.add(grass);
  W.setGrass = (n) => { grass.geometry.dispose(); grass.geometry = makeGrass(n); };

  // ---- Trees and rocks ----
  const g = G.geo, FL = G.flora, FM = FL.materials(U, GLSL), kinds = FL.kinds, spread = {};
  {
    const r = G.rng(99), cells = {}, clear = (x, z) => pads.every((p) => Math.hypot(x - p.x, z - p.z) > (p.r > 20 ? 30 : 17)) && Math.hypot(x - G.FINAL.x, z - G.FINAL.z) > 48;
    W.trees = []; const U0 = (v) => Math.min(v, 1.4);
    for (let i = 0; i < 20500; i++) {
      const x = (r() - 0.5) * SIZE * 0.96, z = (r() - 0.5) * SIZE * 0.96, h = ground(x, z), q = r(), sz = r();
      if (h < 1.8 || steep(x, z) > 0.8 || !clear(x, z)) continue;
      const mt = z < -290, ms = x < -320 && !mt, fw = x > 230 && z < 190 && !mt, wood = G.fbm(x * 0.008 + 90, z * 0.008) + (fw ? 0.55 : 0) - (ms ? 0.25 : 0);
      let k = null;
      if (q < 0.1) k = ms ? "redrock" : "rock"; else if (wood > 0.12 && q < 0.8) k = mt ? (h > 30 ? "snowpine" : "pine") : ms ? (sz > 0.75 ? "dead" : "cactus") : h < 4.2 ? (sz > 0.5 ? "willow" : "elm") : fw ? (q < 0.35 ? "pine" : q < 0.6 ? "oak" : q < 0.7 ? "elm" : "birch") : G.fbm(x * 0.006 + 20, z * 0.006 + 7) > 0.2 ? "maple" : q < 0.35 ? "oak" : q < 0.6 ? "elm" : "birch"; else if (q > 0.965) k = ms ? "cactus" : mt ? (sz > 0.6 ? "dead" : "pine") : h < 5 ? "willow" : sz > 0.7 ? "maple" : "oak"; if (k === "rock" && (h > 32 && mt)) k = "snowrock";
 { const g2 = G.REGIONS.find((d) => Math.hypot(x - d.x, z - d.z) + (sz - 0.5) * 90 < d.r * 0.88); if (g2) { const n = G.fbm(x * 0.012 + 40, z * 0.012, 2), t = q < 0.05; k = { glass: q < 0.5 + n * 0.5 ? "shard" : t ? "rock" : null, caps: q < 0.42 + n * 0.5 ? "cap" : q > 0.93 ? "pine" : null, dunes: q < 0.1 ? "redrock" : q > 0.86 && n > 0 ? "palm" : q > 0.985 ? "cactus" : null, bloom: q < 0.4 + n * 0.6 ? "blossom" : q > 0.95 ? "birch" : null, ash: q < 0.28 ? "basalt" : q > 0.86 ? "burnt" : null, ice: q < 0.24 ? "ice" : q > 0.86 ? "snowpine" : q > 0.8 ? "snowrock" : null }[g2.id]; if (!k && q > 0.5 && q < 0.56) k = { glass: "geode", caps: "log", dunes: "ribs", ash: "vent", ice: "whale", bloom: "menhir" }[g2.id]; } else if (!k && q > 0.945 && h > 4) k = sz < 0.45 ? "log" : sz < 0.75 ? "menhir" : "stump"; }
      if (!k || G.REGIONS.some((d) => Math.hypot(x - d.spot.x, z - d.spot.z) < d.spot.r + 3)) continue;
      const s = k.includes("rock") ? 0.6 + sz * sz * 2.4 : FL.solid[k] ? 0.9 + r() * 0.7 : 0.85 + sz * 0.8, key = k + "|" + Math.floor(x / 192) + "|" + Math.floor(z / 192);
      const it = [x, h - 0.1, z, s, r() * 6.28]; (cells[key] ||= []).push(it); const at = Math.floor(x / 48) + "|" + Math.floor(z / 48); (spread[at] ||= []).push([k, it]);
      if (k.includes("rock")) sp.add(x, h - 1, z, s * 1.7, 1 + s * 1, s * 1.7, { rock: true });
      else if (FL.solid[k]) { const [w, tall, off = 0] = FL.solid[k], c = Math.cos(it[4]), n = Math.sin(it[4]); for (const o of off ? [-off, 0, off] : [0]) sp.add(x + c * o * s, h - 1, z - n * o * s, w * s, 1 + tall * s, w * s, { rock: true }); }
      else { const wide = { shard: 0.95, basalt: 1.35, ice: 0.95 }[k] || 0.55; sp.add(x, h - 1, z, U0(wide * s), 1 + 3 * s, U0(wide * s), { tree: true }); if (!["cactus", "shard", "basalt", "ice", "cap", "dead"].includes(k)) W.trees.push([x, h, z]); }
    }
    const m = new T.Matrix4(), q = new T.Quaternion(), up = G.v3(0, 1, 0);
    for (const key in cells) { const list = cells[key], im = new T.InstancedMesh(kinds[key.split("|")[0]].far, FM.far, list.length); list.forEach(([x, y, z, s, a], i) => im.setMatrixAt(i, m.compose(G.v3(x, y, z), q.setFromAxisAngle(up, a), G.v3(s, s, s)))); im.computeBoundingSphere(); scene.add(im); }
    // The detailed ones: only those round the player, laid out afresh every few steps
    const layer = (geos, mat, shade, n) => { const o = {}; for (const k in geos) { const im = new T.InstancedMesh(geos[k].near || geos[k], mat, n); im.customDepthMaterial = shade; im.count = 0; im.frustumCulled = false; im.castShadow = im.receiveShadow = true; im.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(im); o[k] = im; } return o; };
    const big = layer(kinds, FM.near, FM.shade, 420), low = layer(FL.small, FM.low, FM.lowShade, 260), tidy = (l) => { for (const k in l) l[k].count = 0; }, put = (im, [x, y, z, s, a]) => { if (im.count < im.instanceMatrix.count) im.setMatrixAt(im.count++, m.compose(G.v3(x, y, z), q.setFromAxisAngle(up, a), G.v3(s, s, s))); };
    // What grows on the ground, square by square. The same square always grows the same things
    const SOIL = { glass: ["shardlet", "shardlet", "pebbles", "bell"], caps: ["shrooms", "fern", "shrooms", "fern", "bell"], dunes: ["tuft", "tuft", "pebbles", "bones"], bloom: ["pinks", "rosebush", "daisy", "pinks", "hedge"], ash: ["embers", "embers", "tuft"], ice: ["pebbles", "shardlet"] }, squares = new Map(), square = (i, k) => {
      const key = i * 9973 + k; let l = squares.get(key); if (l) return l; l = []; squares.set(key, l); if (squares.size > 4000) squares.clear(); const r = G.rng(((i * 73856093) ^ (k * 19349663)) >>> 0), n = 1 + Math.floor(r() * 4), cx = (i + 0.5) * 8, cz = (k + 0.5) * 8, reg = G.REGIONS.find((d) => Math.hypot(cx - d.x, cz - d.z) < d.r * 0.88), mood = G.fbm(cx * 0.02 + 5, cz * 0.02, 2);
      for (let j = 0; j < n; j++) { const x = (i + r()) * 8, z = (k + r()) * 8, h = ground(x, z), p = r(), sz = r(), a = r() * 6.28; if (h < 1.1 || steep(x, z) > 0.75 || !clear(x, z)) continue; const mt = z < -290, ms = x < -320 && !mt; let pool = reg ? SOIL[reg.id] : h < 2.6 ? ["reed", "reed", "pebbles"] : ms ? ["tuft", "tuft", "pebbles", "poppy"] : mt ? (h > 28 ? ["pebbles"] : ["fern", "pebbles", "bell"]) : mood > 0.15 ? ["fern", "bush", "fern", "shrooms", "hedge"] : mood > -0.1 ? ["daisy", "bush", "poppy", "hedge", "daisy"] : ["poppy", "bell", "daisy", "bush"]; l.push([pool[Math.floor(p * pool.length)], [x, h - 0.03, z, 0.75 + sz * 0.7, a]]); } return l; };
    let px = 1e9, pz = 1e9; W.plant = (x, z, force) => { if (!force && Math.hypot(x - px, z - pz) < 7) return; px = x; pz = z; tidy(big); tidy(low); const R = FL.near + 8, i0 = Math.floor((x - R) / 48), i1 = Math.floor((x + R) / 48), k0 = Math.floor((z - R) / 48), k1 = Math.floor((z + R) / 48); for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) for (const [n, it] of spread[i + "|" + k] || []) if (Math.hypot(it[0] - x, it[2] - z) < R) put(big[n], it); if (!W.sparse) for (let i = Math.floor((x - 62) / 8); i <= Math.floor((x + 62) / 8); i++) for (let k = Math.floor((z - 62) / 8); k <= Math.floor((z + 62) / 8); k++) if (Math.hypot((i + 0.5) * 8 - x, (k + 0.5) * 8 - z) < 64) for (const [n, it] of square(i, k)) put(low[n], it); for (const l of [big, low]) for (const k in l) { l[k].visible = l[k].count > 0; l[k].instanceMatrix.needsUpdate = true; } };
  }

  const propMat = W.propMat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });

  // ---- Doors ----
  G.portal = (color, r = 1) => new T.ShaderMaterial({
    uniforms: { uTime: U.uTime, c: { value: new T.Color(color) }, k: { value: 1 } }, transparent: true, side: T.DoubleSide, depthWrite: false,
    vertexShader: "varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `uniform float uTime,k; uniform vec3 c; varying vec2 v; void main(){ float r=length(v), a=atan(v.y,v.x); float s=sin(a*3.+r*9.-uTime*3.)*.5+.5; float s2=sin(a*5.-r*14.+uTime*2.)*.5+.5; float e=smoothstep(1.,.8,r); float rim=smoothstep(.62,.9,r)*e; vec3 q=mix(vec3(.01,0.,.03),c,s*s2*.55*(r)+rim); gl_FragColor=vec4(q*1.5,e*k*(.85+rim)); 
      #include <colorspace_fragment>
      }`,
  });
  const beamMat = (color, dark) => new T.ShaderMaterial({ uniforms: { uTime: U.uTime, c: { value: new T.Color(color) }, k: { value: 1 } }, transparent: true, side: T.DoubleSide, depthWrite: false, blending: dark ? T.NormalBlending : T.AdditiveBlending, vertexShader: "varying vec2 v; varying float n; void main(){ v=uv; n=abs(normalize(normalMatrix*normal).z); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: `uniform float uTime,k; uniform vec3 c; varying vec2 v; varying float n; void main(){ float a=sin(v.x*25.+uTime+v.y*20.)*.5+.5; float b=sin(v.x*50.-uTime*2.-v.y*46.)*.5+.5; gl_FragColor=vec4(c*(.5+a*.8+b*.4),clamp(1.-v.y,0.,1.)*(.4+a*.4)*k*min(1.,n*n)); }` });
  let U0 = 11;
  const stone = (x, y, z, big = 1) => {
    const L = G.ruin.pile(U0 += 7), A = 0x9d958f, B = 0xb3aaa0, D = 0x857d7c, rr = L.r;
    // Round steps of worn slabs, two leaning posts, a cracked lintel, and a ring of cut stones round the opening
    for (const [R0, R1, y0, h, n, col] of [[4.9, 6.5, -0.15, 0.5, 26, A], [3.3, 4.9, 0.2, 0.5, 18, B], [1.7, 3.3, 0.2, 0.5, 11, A], [0, 1.7, 0.2, 0.5, 5, B]]) for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * 6.283, q = (R0 + R1) / 2, l = 2 * q * Math.tan(Math.PI / n); L.block(Math.cos(a) * q, y0 + h / 2 + (rr() - 0.5) * 0.03, Math.sin(a) * q, l - 0.03, h, R1 - R0 - 0.03, col, { bend: q, ry: Math.PI / 2 - a, rough: 0.04 }); }
    for (const s of [-1, 1]) { L.wall(2.1 * s, 0.6, -2, 1, 5.3, 1.1, A, { bh: 0.62, bw: 1.2, holes: 0 }); L.block(2.1 * s, 0.85, -2, 1.3, 0.5, 1.4, D); L.block(2.1 * s, 5.68, -2, 1.24, 0.3, 1.34, B); }
    L.block(-1.55, 6.32, -2, 2.95, 0.98, 1.38, B, { rz: -0.012 }); L.block(1.42, 6.29, -2, 3.0, 0.98, 1.36, B, { rz: 0.02 }); L.block(-0.7, 7.08, -2, 2.6, 0.58, 1.15, A, { rough: 0.08 }); L.block(1.25, 7.02, -2, 1.1, 0.48, 1.1, D, { rz: -0.07, rough: 0.09 });
    L.arch(0, 3.35, -2, 1.62, 2.5, 0.34, 0.9, D, 24);
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.52, h = [3, 1.4, 4, 2.2, 3.4, 1][i]; if (Math.sin(a) > 0.9) continue; L.column(Math.cos(a) * 5.6, 0.25, Math.sin(a) * 5.6, h, 0.42, B, { base: A, snapped: h < 3.2 }); }
    L.rubble(0, 0, 6.6, 16, A, (a, b) => (Math.hypot(a, b) > 4.9 ? 0.33 : 0.68), { size: 0.7 });
    const m = G.ruin.mesh(L, scene, x, y, z); m.scale.setScalar(big); G.ruin.ivy([{ at: G.v3(-2.3, 5.9, -1.4), out: G.v3(0, 0, 1), wide: 1, long: 3.4 }, { at: G.v3(1.9, 6.7, -1.28), out: G.v3(0, 0, 1), wide: 1.9, long: 1.5 }, { at: G.v3(2.62, 5.8, -2), out: G.v3(1, 0, 0), wide: 0.9, long: 3 }], m, U0);
    sp.add(x, y - 1, z, 9 * big, 1 + 0.35 * big, 9 * big); sp.add(x, y - 1, z, 6.6 * big, 1 + 0.7 * big, 6.6 * big); if (big > 1) { sp.add(x, y - 1, z, 9.8 * big, 1 + 0.17 * big, 9.8 * big); sp.add(x, y - 1, z, 7.4 * big, 1 + 0.52 * big, 7.4 * big); } for (const s of [-1, 1]) sp.add(x + 2.1 * s * big, y, z - 2 * big, big, 6 * big, 1.1 * big, { climb: true, grip: true }); sp.add(x, y + 5.8 * big, z - 2 * big, 6 * big, 1.6 * big, 1.4 * big, { climb: true, grip: true });
    const p = new T.Mesh(new T.CircleGeometry(1, 40), G.portal(0xa04dff)); p.scale.set(1.65 * big, 2.55 * big, 1); p.position.set(x, y + 3.35 * big, z - 2 * big); scene.add(p);
    const beam = new T.Mesh(new T.CylinderGeometry(7 * big, 2.2 * big, 260, 20, 1, true), beamMat(0x3c1266, true)); beam.position.set(x, y + 130, z - 2 * big); beam.frustumCulled = false; scene.add(beam);
    const light = new T.Mesh(new T.CylinderGeometry(0.9 * big, 1.6 * big, 60, 16, 1, true), beamMat(0xffd98a, false)); light.position.set(x, y + 30, z - 2 * big); scene.add(light);
    // Something to stop at, right in the opening, so you end up standing where you can use the door
    const shut = sp.add(x, y - 0.5, z - 2 * big, 3.4 * big, 6.6 * big, 0.7 * big, { thin: true }); return { p, beam, light, m, shut };
  };
  for (const d of G.DOORS) d.site = stone(d.x, d.y, d.z);
  W.final = stone(G.FINAL.x, ground(G.FINAL.x, G.FINAL.z), G.FINAL.z - 14, 2.1);
  W.final.boxes = sp.boxes.slice(-8); G.LAST.y = ground(G.FINAL.x, G.FINAL.z) + 0.8; // his steps are taller
  W.refresh = () => {
    for (const d of G.DOORS) { const s = d.site; s.shut.solid = d.state !== "dormant"; s.p.visible = d.state !== "dormant"; s.p.material.uniforms.c.value.set(d.state === "open" ? 0x9b3dff : 0xffc45a); s.p.material.uniforms.k.value = d.state === "open" ? 1 : 0.35; s.beam.visible = d.state === "open"; s.light.visible = d.state === "sealed"; }
    const f = W.final, on = G.story.final !== "hidden"; f.m.visible = on; f.p.visible = on; for (const b of f.boxes) b.solid = on; f.beam.visible = G.story.final === "open"; f.light.visible = G.story.final === "sealed"; f.p.material.uniforms.c.value.set(G.story.final === "sealed" ? 0xffc45a : 0xff2d5e);
    W.retarget();
  };

  // ---- Watchtowers ----
  W.towers = G.TOWERS.map(([x, z]) => {
    while (ground(x, z) < 3) x += 12;
    const y = ground(x, z), L = G.ruin.pile(U0 += 7), A = 0xa89f94, B = 0xb9b0a3; L.wall(0, -1, 0, 3.2, 24.2, 3.2, A, { bh: 0.82, bw: 1.35 }); for (const [h, w] of [[-0.6, 4.1], [0.35, 3.75]]) for (const s of [-1, 1]) { L.wall(0, h, s * (w / 2 - 0.3), w, 0.95, 0.6, 0x8f867c, { holes: 0 }); L.wall(s * (w / 2 - 0.3), h, 0, 0.6, 0.95, w - 1.2, 0x8f867c, { holes: 0 }); }
    // A ledge round the top on stone brackets, with broken battlements
    for (const s of [-1, 1]) for (const k of [-1.1, 0, 1.1]) { L.block(k, 22.55, s * 2.05, 0.45, 0.75, 0.9, A); L.block(s * 2.05, 22.55, k, 0.9, 0.75, 0.45, A); } L.wall(0, 23, 0, 6, 0.8, 6, B, { bh: 0.8, bw: 1.5, holes: 0 }); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) L.block(a * 2.6, 24.2, b * 2.6, 0.75, 0.95 - (a + b) * 0.12, 0.75, A, { rough: 0.1, c: 0.08 });
    for (const [h, s] of [[6.4, 1], [13, -1], [18.5, 1]]) { L.block(0, h, s * 1.58, 0.66, 1.3, 0.14, 0x2c2628, { tint: 0 }); L.block(0, h + 0.78, s * 1.6, 1, 0.26, 0.24, B); }
    L.rubble(0, 0, 4.2, 22, A, (a, b) => ground(x + a, z + b) - y); const m = G.ruin.mesh(L, scene, x, y, z); G.ruin.ivy([{ at: G.v3(-0.5, 9, 1.62), out: G.v3(0, 0, 1), wide: 2, long: 8 }, { at: G.v3(1.62, 6, 0.4), out: G.v3(1, 0, 0), wide: 2, long: 5.5 }, { at: G.v3(0.6, 23, -3.02), out: G.v3(0, 0, -1), wide: 3.4, long: 3 }], m, U0);
    sp.add(x, y - 2, z, 3.2, 25.5, 3.2, { climb: true, grip: true }); sp.add(x, y + 23, z, 6, 0.8, 6, { climb: true, grip: true });
    return { x, z, y: y + 23.8 };
  });

  // ---- Light, sky and weather ----
  const sun = (W.sun = new T.DirectionalLight(0xffffff, 3)), hemi = (W.hemi = new T.HemisphereLight(0xffffff, 0x556044, 1)); scene.add(sun, sun.target, hemi);
  G.shadowed = (l, r = 48) => { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); const c = l.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 260; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.06; };
  G.shadowed(sun); scene.fog = new T.FogExp2(0xffffff, 0.002);
  const sky = new T.Mesh(new T.SphereGeometry(1800, 32, 20), new T.ShaderMaterial({
    uniforms: U, side: T.BackSide, depthWrite: false, fog: false, vertexShader: "varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: GLSL + `varying vec3 d; uniform vec3 uTop,uHor,uSun,uSunC; uniform float uG,uNight; float f(vec2 p){ return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+7.)*.15+vn(p*9.)*.08; }
      void main(){ vec3 n=normalize(d); float y=max(0.,n.y); vec3 c=mix(uHor,uTop,pow(y,.55)); float s=max(0.,dot(n,uSun)); c+=uSunC*(pow(s,900.)*3.+pow(s,14.)*.18)*(1.-uG*.9);
      if(uNight>.01&&n.y>0.){ vec2 q=n.xz/(n.y+.3)*90.; float h=hash(floor(q)); c+=step(.985,h)*smoothstep(.4,.0,length(fract(q)-.5))*uNight*(1.-uG)*.9; }
      if(n.y>.01){ vec2 p=n.xz/(n.y+.12)*1.6+uTime*.012; float k=smoothstep(mix(.52,.2,uG),mix(.8,.65,uG),f(p)); vec3 cc=mix(uHor*1.12+uSunC*.1,uTop*.55+vec3(.05,.03,.08),uG); cc*=.85+.4*f(p*1.7+4.); c=mix(c,cc,k*smoothstep(.01,.2,n.y)*.9); }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  })); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  const RN = 900, rp = new Float32Array(RN * 6), rg = new T.BufferGeometry(); rg.setAttribute("position", new T.BufferAttribute(rp, 3));
  const drops = [...Array(RN)].map(() => [G.rand(-22, 22), G.rand(0, 24), G.rand(-22, 22)]), rainLines = new T.LineSegments(rg, new T.LineBasicMaterial({ color: 0xaab4d8, transparent: true, opacity: 0.4, fog: false })); rainLines.frustumCulled = false; scene.add(rainLines);

  const K = { top: C2(0x2f74cf), hor: C2(0xb5daf0), dusk: C2(0xf39a5c), dTop: C2(0x4a4c94), nTop: C2(0x070c22), nHor: C2(0x1c2a4c), gTop: C2(0x231a38), gHor: C2(0x5a4a69), sunDay: C2(0xfff1d6), sunLow: C2(0xffa860), moon: C2(0x8fa8e6) }, a1 = new T.Color(), a2 = new T.Color();
  W.setMap = (on) => { for (const d of G.DOORS) d.site.beam.visible = d.state === "open"; U.uMap.value = on ? 1 : 0; rainLines.visible = grass.visible = !on; sky.scale.setScalar(on ? 3 : 1); scene.fog.density = on ? 0.00016 : U.uFogD.value; };
  let tick = 0;
  W.update = (dt, cam, focus) => {
    U.uTime.value += dt; U.uBlast.value.w *= Math.exp(-2.6 * dt); W.time = (W.time + dt / 1000) % 1;
    if ((tick += dt) > 0.1) { const f = 1 - Math.exp(-0.35 * tick), px = gTex.image.data; for (let i = 0; i < gloom.length; i++) { gloom[i] += (aim[i] - gloom[i]) * f; px[i] = gloom[i] * 255; } gTex.needsUpdate = true; tick = 0; }
    // Days are long and nights are short
    const day = W.time < 0.76 ? (W.time / 0.76) * Math.PI : Math.PI + ((W.time - 0.76) / 0.24) * Math.PI, el = Math.sin(day), L = S(-0.12, 0.25, el), low = 1 - S(0.08, 0.5, Math.abs(el));
    const g = (W.g = G.damp(W.g ?? 0.5, W.gloomAt(focus.x, focus.z), 1.2, dt));
    a1.copy(K.nTop).lerp(K.top, L).lerp(K.dTop, low * 0.6); U.uTop.value.copy(a1).lerp(K.gTop, g * 0.92).multiplyScalar(0.35 + 0.65 * L + 0.25 * (1 - g));
    a2.copy(K.nHor).lerp(K.hor, L).lerp(K.dusk, low * 0.75 * (el > -0.1 ? 1 : 0.2)); U.uHor.value.copy(a2).lerp(K.gHor, g * 0.85).multiplyScalar(0.45 + 0.55 * L);
    U.uG.value = g; U.uNight.value = 1 - L; if (U.uMap.value > 0.5) { U.uTop.value.copy(K.top); U.uHor.value.copy(K.hor); U.uG.value = U.uNight.value = 0; } // The map always has fair weather
    const up = el > -0.03, az = Math.cos(day) * (up ? 1 : -1); U.uSun.value.set(az * 0.85, Math.abs(el) * 0.95 + 0.12, 0.42).normalize();
    a1.copy(up ? K.sunDay : K.moon).lerp(K.sunLow, up ? low * 0.8 : 0); const force = (up ? 3.3 * S(-0.03, 0.25, el) : 0.9) * (1 - g * 0.66);
    W.bolt = Math.max(0, W.bolt - dt * 3); sun.color.copy(a1); sun.intensity = force + 0.05; U.uSunC.value.copy(a1).multiplyScalar(force / 3);
    hemi.color.copy(U.uHor.value).lerp(C2(0xffffff), 0.35); hemi.groundColor.set(0x5a6148); hemi.intensity = 1.0 + 0.75 * L + W.bolt * 3 + g * 0.25;
    U.uLight.value.copy(a1).multiplyScalar(force * 0.42).add(a2.copy(hemi.color).multiplyScalar(hemi.intensity * 0.5));
    const under = cam.position.y < 0 && U.uMap.value < 0.5, fogD = under ? 0.05 : G.lerp(0.0014, 0.0062, S(0.3, 0.95, g)) + (1 - L) * 0.0006;
    U.uFogD.value = under ? fogD : G.damp(U.uFogD.value, fogD, 2, dt); U.uFog.value.copy(under ? a1.set(0x0f4a5c) : U.uHor.value); if (!under) { const q = G.regionAt(cam.position.x, cam.position.z); W.tint = G.damp(W.tint || 0, q ? 0.3 : 0, 1.2, dt); if (q) (W.tone ||= new T.Color()).set(q.rim); if (W.tint > 0.01) U.uFog.value.lerp(a1.copy(W.tone).multiplyScalar(0.35 + 0.65 * G.clamp(U.uLight.value.g / 1.5)), W.tint); } scene.fog.color.copy(U.uFog.value); if (U.uMap.value < 0.5) scene.fog.density = U.uFogD.value;
    // Move the shadows in whole texels, or their edges crawl
    const t = 96 / 2048, fx = Math.round(focus.x / t) * t, fz = Math.round(focus.z / t) * t; sun.target.position.set(fx, focus.y, fz); sun.position.set(fx, focus.y, fz).addScaledVector(U.uSun.value, 120);
    sky.position.copy(cam.position); water.position.set(cam.position.x, 0, cam.position.z); U.uCenter.value.copy(focus); if (U.uMap.value < 0.5) W.plant(focus.x, focus.z);
    W.wet = G.damp(W.wet, S(0.5, 0.8, g), 0.6, dt); rainLines.material.opacity = W.wet * 0.42; rainLines.visible = W.wet > 0.03 && U.uMap.value < 0.5 && !under;
    if (rainLines.visible) { const c = cam.position; drops.forEach((p, i) => { p[1] -= dt * 26; if (p[1] < -8) { p[0] = G.rand(-22, 22); p[2] = G.rand(-22, 22); p[1] += 30; } const o = i * 6, x = c.x + p[0], z = c.z + p[2]; rp[o] = x; rp[o + 1] = c.y + p[1]; rp[o + 2] = z; rp[o + 3] = x + 0.06; rp[o + 4] = c.y + p[1] + 0.65; rp[o + 5] = z; }); rg.attributes.position.needsUpdate = true; }
    if (g > 0.72 && W.wet > 0.5 && Math.random() < dt * 0.05) { W.bolt = 1; G.audio.play("thunder"); }
  };
})();

// The land: height, water, plants, door sites, sky and weather. All of it reads the gloom map, which follows the open doors.
"use strict";
(() => {
  const T = THREE, SIZE = 3072, HALF = SIZE / 2, N = 768, CELL = SIZE / N, S = G.smooth;
  const W = (G.world = { SIZE, time: 0.33, wet: 0, bolt: 0 });
  const scene = (W.scene = new T.Scene());
  const hs = new Float32Array((N + 1) * (N + 1));

  // Much quicker than Math.hypot, and the land asks for millions
  const far = (a, b) => Math.sqrt(a * a + b * b);
  // ---- Height ----
  const riverX = (z) => 120 + Math.sin(z * 0.008) * 70 + Math.sin(z * 0.021) * 22;
  // Mountains: ridges that split into smaller ridges, bent so none runs straight, with a few great peaks standing over the rest. [x, z, how high, how wide]
  const RANGES = [[-1090, -190, 105, 230], [-985, 670, 100, 220], [1085, -425, 125, 240], [965, 640, 95, 210]]; // Mountains away from the north, each a range of its own
  const PEAKS = (W.peaks = [[120, -620, 205, 270], [-420, -640, 120, 210], [-330, -400, 90, 190], [330, -800, 110, 200], [-130, -430, 95, 170], [360, -560, 70, 160], [-600, -960, 130, 230], [0, -1090, 160, 250], [430, -1090, 135, 230], ...RANGES]);
  // How far into the mountains a place is, 0 to 1. n roughens the edge
  const high = (x, z, n = 0) => { let k = 0; for (const [px, pz, , r] of RANGES) { const d = far(x - px, z - pz); if (d < r * 1.3) k = Math.max(k, 1 - S(r * 0.6, r * 1.02, d + n)); } return k; };
  const cold = (W.cold = (x, z) => Math.max(1 - S(-320, -225, z), high(x, z)));
  const crags = (x, z) => {
    const bx = x + G.fbm(x * 0.0045 + 7, z * 0.0045, 2) * 90, bz = z + G.fbm(x * 0.0045, z * 0.0045 + 31, 2) * 90; let s = 0, a = 1, f = 0.0052, w = 1, all = 0;
    for (let i = 0; i < 5; i++) { let n = 1 - Math.abs(G.noise(bx * f + i * 13.7, bz * f + i * 5.1)); n = n * n * w; s += n * a; all += a; w = G.clamp(n * 1.7); a *= 0.5; f *= 2.13; }
    let top = 0; for (const [px, pz, h, r] of PEAKS) { const d = far(bx - px, bz - pz) / r; if (d < 1) top = Math.max(top, h * (1 - d) ** 1.35); }
    s /= all; return 8 + s * s * 105 + top * (0.62 + s * 0.75);
  };
  const raw = (x, z) => {
    const fbm = G.fbm, out = far(x, z) / HALF; if (out > 1.14) return -24; const edge = out + fbm(x * 0.003 + 10, z * 0.003) * 0.13, isle = 1 - S(0.74, 0.98, edge); if (isle <= 0) return -24;
    let h = 9 + fbm(x * 0.004, z * 0.004) * 15 + fbm(x * 0.016, z * 0.016) * 3;
    const mt = Math.max(1 - S(-430, -190, z + fbm(x * 0.006, 4) * 80), high(x, z, fbm(x * 0.012, z * 0.012, 2) * 60));
    if (mt > 0) h += mt * (crags(x, z) - 8);
    const ms = (1 - S(-430, -250, x)) * (1 - mt), m = fbm(x * 0.0062 + 50, z * 0.0062);
    h += ms * (S(0.0, 0.07, m) * 24 + S(0.24, 0.31, m) * 26 + 3);
    // Rough country: long outcrops of bare rock standing out of the plains, thick in some places and gone in others
    { const wild = S(-0.05, 0.22, fbm(x * 0.0034 + 77, z * 0.0034 + 5, 2)) * (1 - mt) * (1 - ms); if (wild > 0) { const t = 1 - Math.abs(G.noise(x * 0.0085 + fbm(x * 0.02, z * 0.02, 2) * 0.35 + 60, z * 0.0085)); h += wild * (S(0.8, 0.88, t) * 5 + S(0.9, 0.955, t) * (6 + 5 * G.noise(x * 0.03, z * 0.03))); } }
    h -= S(150, 330, x) * S(130, 280, z) * (9 + fbm(x * 0.01, z * 0.01) * 16); let wet = 0, bend = null, n = 0;
    for (const q of G.REGIONS) {
      let d = far(x - q.x, z - q.z); if (d > q.r + 75) continue; if (bend === null) { bend = fbm(x * 0.007 + 5, z * 0.007, 3) * 70; n = fbm(x * 0.009 + 20, z * 0.009, 3); } d += bend; if (d > q.r) continue; const w = 1 - S(q.r * 0.62, q.r, d); let v;
      if (q.id === "glass") v = 15 + n * 12 + S(0.05, 0.12, n) * 6; else if (q.id === "caps") v = 9 + n * 13; else if (q.id === "dunes") v = 9 + Math.pow(1 - Math.abs(G.noise(x * 0.011 + z * 0.004, z * 0.017)), 2) * 11 + n * 4; else if (q.id === "bloom") v = 16 + n * 20; else if (q.id === "ash") v = 6 + (S(-0.05, 0.03, n) + S(0.16, 0.24, n) + S(0.34, 0.42, n)) * 4.5 + n * 3;
      // Broken highland in steps; a bog with pools; steep little hills; and pale terraces, each a step above the last
      else if (q.id === "storm") v = 24 + (S(-0.22, -0.12, n) + S(0.0, 0.08, n) + S(0.2, 0.27, n)) * 9 + n * 9 + S(0.72, 0.95, 1 - Math.abs(G.noise(x * 0.012, z * 0.012 + 9))) * 7; else if (q.id === "fen") { v = 1.7 + n * 4 + fbm(x * 0.035, z * 0.035, 2) * 1.8; wet = Math.max(wet, w); } else if (q.id === "amber") v = 15 + n * 26 + fbm(x * 0.02, z * 0.02, 2) * 4; else if (q.id === "spring") { const t = 6 + n * 9; v = 7 + (Math.floor(t) + S(0.72, 1, t - Math.floor(t))) * 1.9; } else v = 20 + (S(-0.3, 0, n) + S(0.05, 0.36, n)) * 6 + n * 7;
      h = G.lerp(h, v, w);
    }
    h = Math.max(h, 2.2 - Math.max(wet, S(150, 330, x) * S(130, 280, z)) * 20);
    h = G.lerp(h, -4.5, (1 - S(9, 58, Math.abs(x - riverX(z)))) * S(-400, -290, z) * (1 - S(560, 640, z)));
    const c = far(x - G.FINAL.x, z - G.FINAL.z);
    if (c < 110) h = G.lerp(h, c < 36 ? 8 : c < 58 ? 8 + S(36, 58, c) * 17 : 25 - S(58, 110, c) * 14, 1 - S(80, 110, c));
    return G.lerp(-24, h, isle);
  };
  const pads = [...G.DOORS.map((d) => ({ ...d, r: 15, b: 34 })), ...G.RUINS.map((v) => ({ ...v, r: 30, b: 62 })), ...G.REGIONS.map((q) => ({ ...q.spot })), ...G.SITES, ...G.TOWNS.map((t) => ({ ...t }))];
  for (const p of pads) { let s = 0; for (let i = 0; i < 8; i++) s += raw(p.x + Math.cos(i) * 10, p.z + Math.sin(i) * 10); p.h = Math.max(4, s / 8); }
  G.DOORS.forEach((d, i) => (d.y = pads[i].h)); G.RUINS.forEach((v, i) => (v.y = pads[i + G.DOORS.length].h)); G.TOWNS.forEach((v, i) => (v.y = pads[pads.length - G.TOWNS.length + i].h));
  for (let k = 0; k <= N; k++) for (let i = 0; i <= N; i++) {
    hs[k * (N + 1) + i] = raw(i * CELL - HALF, k * CELL - HALF);
  }
  // Each level place, only where it reaches
  for (const p of pads) { const lo = (v) => Math.max(0, Math.ceil((v - p.b + HALF) / CELL)), hi = (v) => Math.min(N, Math.floor((v + p.b + HALF) / CELL)); for (let k = lo(p.z); k <= hi(p.z); k++) for (let i = lo(p.x); i <= hi(p.x); i++) { const d = far(i * CELL - HALF - p.x, k * CELL - HALF - p.z), o = k * (N + 1) + i; if (d < p.b) hs[o] = G.lerp(p.h, hs[o], S(p.r, p.b, d)); } }
  const at = (i, k) => hs[G.clamp(k, 0, N) * (N + 1) + G.clamp(i, 0, N)];
  const ground = (W.ground = (x, z) => {
    const u = (x + HALF) / CELL, v = (z + HALF) / CELL, i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k;
    const h10 = at(i + 1, k), h01 = at(i, k + 1);
    if (a + b < 1) { const h = at(i, k); return h + (h10 - h) * a + (h01 - h) * b; }
    const h = at(i + 1, k + 1); return h + (h01 - h) * (1 - a) + (h10 - h) * (1 - b);
  });
  const slope = (W.slope = (x, z) => ({ x: (ground(x + 1, z) - ground(x - 1, z)) / 2, z: (ground(x, z + 1) - ground(x, z - 1)) / 2 }));
  const roads = G.roads.plan(ground, SIZE, riverX);
  const steep = (x, z) => { const s = slope(x, z); return far(s.x, s.z); };
  const sp = (W.space = G.makeSpace({ name: "land", outside: true, scene, ground, killY: -80, water: () => 0, normal: (x, z) => { const s = slope(x, z); return G.v3(-s.x, 1, -s.z).normalize(); } }));

  // ---- Gloom: 1 near an open door, 0 where all is well ----
  const GN = 64, gloom = new Float32Array(GN * GN).fill(0.6), aim = new Float32Array(GN * GN).fill(0.6), gTex = new T.DataTexture(new Uint8Array(GN * GN), GN, GN, T.RedFormat);
  gTex.minFilter = gTex.magFilter = T.LinearFilter;
  W.retarget = () => {
    const open = G.DOORS.filter((d) => d.state === "open"), all = Math.min(0.36, open.length * 0.042), /* The whole island gets darker as more of them stand open */ end = G.story?.final === "open" ? 0.92 : 0;
    for (let k = 0; k < GN; k++) for (let i = 0; i < GN; i++) {
      const x = ((i + 0.5) / GN) * SIZE - HALF, z = ((k + 0.5) / GN) * SIZE - HALF; let g = all;
      for (const d of open) { const c = d.found || !d.dark ? d : d.dark; g = Math.max(g, 0.96 * (1 - S(d.found ? 70 : 115, d.found ? 330 : 310, far(x - c.x, z - c.z)))); }
      aim[k * GN + i] = Math.max(g, end * (1 - S(300, 900, far(x - G.FINAL.x, z - G.FINAL.z))));
    }
  };
  W.settle = () => { gloom.set(aim); G.blight?.sky(0, true); };
  W.gloomAt = (x, z) => {
    const u = G.clamp(((x + HALF) / SIZE) * GN - 0.5, 0, GN - 1.001), v = G.clamp(((z + HALF) / SIZE) * GN - 0.5, 0, GN - 1.001), i = u | 0, k = v | 0, a = u - i, b = v - k, g = (p, q) => gloom[q * GN + p];
    return G.lerp(G.lerp(g(i, k), g(i + 1, k), a), G.lerp(g(i, k + 1), g(i + 1, k + 1), a), b);
  };

  // ---- What the shaders share ----
  const hTex = new T.DataTexture(new Uint16Array(hs.length), N + 1, N + 1, T.RedFormat, T.HalfFloatType); for (let i = 0; i < hs.length; i++) hTex.image.data[i] = T.DataUtils.toHalfFloat(hs[i]);
  hTex.minFilter = hTex.magFilter = T.LinearFilter; hTex.needsUpdate = true;
  const mask = new Uint8Array((N + 1) * (N + 1)), mTex = new T.DataTexture(mask, N + 1, N + 1, T.RedFormat); mTex.minFilter = mTex.magFilter = T.LinearFilter; mTex.unpackAlignment = 1;
  const U = (W.U = { uGloom: { value: gTex }, uHeight: { value: hTex }, uMask: { value: mTex }, uTime: { value: 0 }, uBlast: { value: new T.Vector4(0, 0, 1, 0) }, uCenter: { value: G.v3() }, uR: { value: 62 }, uFog: { value: new T.Color() }, uFogD: { value: 0.002 }, uLight: { value: new T.Color() }, uSun: { value: G.v3(0, 1, 0) }, uSunC: { value: new T.Color() }, uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uG: { value: 0 }, uNight: { value: 0 }, uRoad: { value: null }, uTurf: { value: null }, uCam: { value: G.v3() }, uWho: { value: G.v3() } });
  const GLSL = `uniform sampler2D uGloom, uHeight, uMask, uRoad, uTurf; uniform float uTime;
    vec2 wuv(vec2 p){ return p/${SIZE.toFixed(1)}+.5; } vec2 huv(vec2 p){ return ((p+${HALF.toFixed(1)})/${CELL.toFixed(1)}+.5)/${(N + 1).toFixed(1)}; }
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }\n`;
  W.GLSL = GLSL;
  // The sky in one direction, clouds and all. The dome, the water and the far haze all use it, so they always agree
  const SKY = `uniform vec3 uTop,uHor,uSun,uSunC; uniform float uG,uNight;
    float cf(vec2 p){ return vn(p)*.5+vn(p*2.03+3.)*.26+vn(p*4.1+7.)*.14+vn(p*8.3+1.)*.07+vn(p*16.7+5.)*.03; }
    vec3 skyc(vec3 n){ float y=max(0.,n.y); vec3 c=mix(uHor,uTop,pow(y,.5)); float s=max(0.,dot(n,uSun)); return c+uSunC*(pow(s,6.)*.14+pow(s,48.)*.3)*(1.-uG*.9)*(1.-uNight*.8); }
    vec4 clouds(vec3 n,float fine){ if(n.y<.01) return vec4(0.); vec2 p=n.xz/(n.y+.14)*1.25+vec2(uTime*.009,uTime*.004); vec2 warp=vec2(vn(p*.7),vn(p*.7+9.))*.7; float f=cf(p+warp); vec2 sd=normalize(uSun.xz+.001)*.16; float toward=fine>.5?cf(p+warp+sd):f; float lo=mix(.5,.3,uG), k=smoothstep(lo,lo+mix(.2,.3,uG),f); float lit=clamp(.62+(f-toward)*3.4,0.,1.), thick=smoothstep(lo+.05,lo+.42,f); float s=max(0.,dot(n,uSun));
      vec3 shade=mix(uHor*.72+uTop*.3,uTop*.8+vec3(.03,.01,.05),uG), bright=mix(uHor*.75+uSunC*.62+.06,uHor*1.1,uG); vec3 c=mix(bright,shade,clamp(thick*.75+(1.-lit)*.55,0.,1.)); c+=uSunC*pow(s,10.)*(1.-thick)*.8*(1.-uG); return vec4(c,k*smoothstep(.01,.17,n.y)*mix(.93,.97,uG)); }\n`;
  // Flattens the grass round a blow
  W.blast = (p, r) => { if (G.space?.outside) U.uBlast.value.set(p.x, p.z, r, 1); };
  // Shadows of clouds going over
  const CLOUD = "float cloud(vec2 p){ float n=vn(p*.011+uTime*.05)*.65+vn(p*.027-uTime*.03)*.35; return mix(1.,.66,smoothstep(.5,.72,n)); }\n";

  // Broken mountain rock on one face: long splits that run down it, shorter ones across, and grain
  const CRAG = "float crk(float v){ return min(1.,abs(v*2.-1.)*2.1); } float crag(vec2 q,float px){ vec2 w=q+vec2(vn(q*.05)*9.+vn(q*.31)*1.6,vn(q*.045+7.)*6.+vn(q*.27+3.)*2.); float s=w.x*.35+w.y*.2, a=crk(vn(w*vec2(.15,.045))), b=crk(vn(vec2(w.x*.42+w.y*.12,w.y*.17-w.x*.05)+9.)), c=crk(vn(vec2(w.x*1.1-w.y*.3,w.y*.6+w.x*.2)+4.)); float face=vn(vec2(s*.8,w.y*.1+vn(q*.09)*3.)); float v=.16+face*.2+a*.22+mix(b,.7,smoothstep(.3,1.2,px))*.22+mix(c,.7,smoothstep(.1,.5,px))*.16; if(px<.12){ float n=1.-smoothstep(.02,.12,px); v+=n*((crk(vn(w*vec2(3.1,1.7)+13.))-.7)*.16+(vn(w*vec2(11.,8.))-.5)*.16); } return v; }\n";

  // ---- Ground ----
  const col = new T.Color(), C2 = (h) => new T.Color(h), P = { grass: C2(0x5c7d40), grass2: C2(0x8f9850), dry: C2(0xb09a5a), sand: C2(0xe2cf96), rock: C2(0x8b8783), crag: C2(0x5d626d), red: C2(0xb8693f), red2: C2(0xcf8a55), snow: C2(0xf1f6fb), bed: C2(0x5f7a72), path: C2(0xa48a62), ash: C2(0x5d5560), moss: C2(0x44703a) };
  const C3 = new T.Color(), C4 = new T.Color();
  const paint = (x, z, h, s) => {
    const n = G.fbm(x * 0.02, z * 0.02, 3), mt = Math.max(1 - S(-400, -220, z + n * 50), high(x, z, n * 50)), ms = (1 - S(-400, -260, x + n * 40)) * (1 - mt), fw = S(200, 330, x) * (1 - S(120, 220, z)) * (1 - mt);
    col.copy(P.grass).lerp(P.grass2, G.clamp(n + 0.5)); col.lerp(P.moss, fw * 0.7); col.lerp(P.dry, ms * 0.85);
    const rock = S(0.72, 1.05, s) * (1 - mt * S(60, 130, h) * (1 - S(1.3, 2, s)) * 0.8); col.lerp(P.snow, mt * S(26, 48, h + n * 12)); if (rock) col.lerp(mt > 0.5 ? P.crag : ms > 0.4 ? (Math.sin(h * 0.9) > 0 ? P.red : P.red2) : P.rock, rock);
    col.lerp(P.sand, 1 - S(0.8, 2.4, h)); if (h < -0.5) col.lerp(P.bed, S(0.5, 4, -h));
    let reg = null, rk = 0; for (const q of G.REGIONS) { const k = 1 - S(q.r * 0.7, q.r * 0.95, far(x - q.x, z - q.z) + n * 60); if (k > rk) { rk = k; reg = q; } } if (reg && h > 0.8) { C3.set(reg.ground).lerp(C4.set(reg.ground2), G.clamp(n * 1.6 + 0.5)); if (reg.id === "ash") C3.lerp(C4.set(0xff5a1e), S(0.035, 0.0, Math.abs(G.noise(x * 0.03, z * 0.03))) * 0.85); if (rock) { if (reg.id === "ice") C3.lerp(P.crag, rock); else C3.multiplyScalar(1 - rock * 0.3); } col.lerp(C3, rk); }
    for (const v of G.RUINS) { const d = far(x - v.x, z - v.z); if (d < 45) col.lerp(P.path, (1 - S(13, 24, d + n * 9)) * 0.7); } for (const v of G.TOWNS) { const d = far(x - v.x, z - v.z); if (d < 45) col.lerp(P.path, (1 - S(12, 27, d + n * 9)) * 0.55); }
    for (const v of G.SITES) { const d = far(x - v.x, z - v.z); if (d < 40) col.lerp(P.path, (1 - S(v.r * 0.55, v.r * 1.05, d + n * 7)) * 0.45); }
    for (const v of G.DOORS) { const d = far(x - v.x, z - v.z); if (d < 45) col.lerp(P.rock, (1 - S(7, 13, d + n * 4)) * 0.7); }
    col.lerp(P.ash, 1 - S(26, 46, far(x - G.FINAL.x, z - G.FINAL.z) + n * 8));
    let bare = 1; for (const v of G.TOWNS) { const d = far(x - v.x, z - v.z); if (d < 45) bare *= S(13, 25, d + n * 7); } for (const v of G.RUINS) { const d = far(x - v.x, z - v.z); if (d < 45) bare *= S(14, 23, d + n * 7); } for (const v of G.SITES) { const d = far(x - v.x, z - v.z); if (d < 40) bare *= S(v.r * 0.55, v.r * 0.95, d + n * 5); } for (const v of G.DOORS) { const d = far(x - v.x, z - v.z); if (d < 45) bare *= S(6, 12, d + n * 3); } bare *= S(30, 46, far(x - G.FINAL.x, z - G.FINAL.z));
    return { grass: bare * G.lerp(G.clamp((1 - rock) * S(1.6, 3, h) * (1 - mt * S(20, 40, h)) * (1 - ms * 0.45)), reg ? reg.grass * (1 - rock) * S(1.6, 3, h) : 0, rk) };
  };
  const pic = document.createElement("canvas"); pic.width = pic.height = N; const pctx = pic.getContext("2d"), img = pctx.createImageData(N, N), turf = new Uint8Array((N + 1) * (N + 1) * 4), tTex = new T.DataTexture(turf, N + 1, N + 1, T.RGBAFormat); tTex.colorSpace = T.SRGBColorSpace; tTex.minFilter = tTex.magFilter = T.LinearFilter; U.uTurf.value = tTex;
  const groundMat = new T.MeshLambertMaterial({ vertexColors: true });
  groundMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; varying vec3 vWN;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWP=position; vWN=normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; varying vec3 vWN; float bmp=0.;\n" + GLSL + CLOUD + CRAG).replace("#include <fog_fragment>", "float fogFactor=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth*mix(1.,.3,smoothstep(20.,150.,vWP.y))); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);").replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { vec3 qx=dFdx(-vViewPosition), qy=dFdy(-vViewPosition), r1=cross(qy,normal), r2=cross(normal,qx); float dt=dot(qx,r1), fade=clamp(1.25-length(vViewPosition)*.014,0.,1.); vec3 gr=sign(dt)*(dFdx(bmp)*r1+dFdy(bmp)*r2); vec3 bent=normalize(abs(dt)*normal-gr*fade); normal=normalize(mix(normal,bent,.8)); }`).replace("#include <color_fragment>", `#include <color_fragment>
      float gl=texture2D(uGloom,wuv(vWP.xz)).r; vec2 wx=vWP.xz; float n0=vn(wx*.19), n1=vn(wx*.9)*.5+vn(wx*3.7)*.3+vn(wx*13.)*.2; vec3 nw=normalize(vWN); float up=nw.y;
      float px=length(fwidth(vWP)), gd=length(vViewPosition), nr=clamp(1.25-gd*.03,0.,1.), mid=clamp(1.3-gd*.007,0.,1.); vec3 base=diffuseColor.rgb;
      float sand=smoothstep(.12,.3,base.r-base.b)*smoothstep(.3,.5,base.g), snow=smoothstep(.45,.65,min(base.r,min(base.g,base.b)));
      vec4 rp=texture2D(uRoad,wuv(wx)); float road=smoothstep(.3,.7,rp.r+(n1-.5)*.55)*(1.-smoothstep(.62,.5,up));
      float st=smoothstep(.84,.66,up+(vn(wx*.9+vWP.y*.4)-.5)*.12+(n0-.5)*.06);
      // Meadow: broad patches of light and dark, so no field is one flat color
      vec3 soil=base*(.52+.42*n1)*mix(.84,1.16,n0); soil*=mix(vec3(.9,.98,.86),vec3(1.1,1.03,.9),vn(wx*.047+20.)); bmp=((vn(wx*.9)*.5+vn(wx*3.7)*.3)*.16+vn(wx*13.)*.032*(1.-smoothstep(.015,.06,px))+vn(wx*2.3)*.1)*(1.-snow*.7);
      if(sand>.01){ float dir=wx.x*.8+wx.y*.45+vn(wx*.12)*9.; float rip=sin(dir*5.2+vn(wx*.7)*3.); soil*=1.+rip*.05*sand*nr; bmp+=rip*.028*sand*mid*(1.-road); }
      vec3 flat0=soil; float flatB=bmp;
      // Cliffs: beds of stone, tilted a little, split by cracks and capped with light
      if(st>.003){ float side=step(abs(nw.x),abs(nw.z)); vec2 q=mix(vWP.zy,vWP.xy,side); float wob=vn(q*vec2(.07,.12))*2.2+vn(q*.33)*.5; float bed=q.y*.3+q.x*.04+wob, soft=(1.-smoothstep(.25,.9,fwidth(q.y)+fwidth(q.x)))*(1.-min(1.,fwidth(side)*9.)), fb=fract(bed), idb=floor(bed); float step1=smoothstep(0.,.16,fb)*(1.-smoothstep(.8,1.,fb)*.45);
        float vx=q.x*(.16+.16*hash(vec2(idb,3.)))+hash(vec2(idb,9.))*9.+vn(q*.8)*.35, fv=abs(fract(vx)-.5); float crack=smoothstep(.5,.46,fv)*smoothstep(0.,.07,fb); float gr=vn(q*1.1)*.5+vn(q*3.7)*.3+mix(.5,vn(q*13.),1.-smoothstep(.02,.07,px))*.2; float tone=hash(vec2(idb,floor(vx)));
        vec3 rk=base*(.5+.5*gr)*mix(.82,1.16,tone)*mix(.55,1.,step1)*mix(.62,1.,crack); rk*=mix(vec3(1.),vec3(1.08,1.,.9),vn(q*.3)); soil=mix(soil,rk,st); bmp=mix(bmp,(step1*.5+crack*.22+gr*.5+tone*.14)*soft*(1.-snow*.55),st); }
      // The mountains: dark, split rock, with snow lying wherever it's level enough to hold it
      float mk=smoothstep(.2,.8,texture2D(uTurf,huv(wx)).a+(n0-.5)*.6*step(.02,texture2D(uTurf,huv(wx)).a)), cold=0.;
      if(mk>.003){ float side=smoothstep(.36,.64,abs(nw.z)/(abs(nw.x)+abs(nw.z)+.001)); float cr=mix(crag(vWP.zy,px),crag(vWP.xy+40.,px),side); float bare=smoothstep(.9,.74,up+(cr-.5)*.22);
        vec3 rk=mix(vec3(.03,.034,.044),vec3(.25,.25,.265),smoothstep(.3,.92,cr))*mix(.8,1.2,n0)*mix(vec3(1.),vec3(1.12,1.,.86),vn(vWP.xz*.03+vWP.y*.02));
        float line=mix(1.12,.6,smoothstep(14.,90.,vWP.y+(n0-.5)*22.))-.2*smoothstep(90.,190.,vWP.y); line=mix(line,.7,snow*(1.-st)); cold=smoothstep(-.045,.075,up+(cr-.5)*.4+(vn(wx*.33)-.5)*.1-line);
        vec3 sc=mix(vec3(.6,.7,.84),vec3(.88,.92,.96),smoothstep(.3,.8,n1*.6+vn(wx*.06)*.5)); vec3 m=mix(mix(flat0,rk,bare),sc,cold); soil=mix(soil,m,mk); bmp=mix(bmp,mix(mix(flatB,cr*1.5,bare),flatB*.35+cr*.22*bare,cold),mk); st*=1.-mk*(1.-bare); snow=max(snow,cold*mk); }
      // Close to, there's grain, tufts and small stones in it
      if(nr>0.){ float f1=vn(wx*28.), f2=vn(wx*61.+4.), f3=vn(wx*6.3+9.); soil*=1.+nr*((f1-.5)*.3+(f2-.5)*.22+(f3-.5)*.2)*(1.-snow*.6); bmp+=nr*(f1*.03*(1.-smoothstep(.008,.03,px))+f3*.05)*(1.-st)*(1.-snow*.8); vec2 pc=floor(wx*2.3), pf=fract(wx*2.3)-.5; float ph=hash(pc+3.); vec2 po=(vec2(hash(pc+7.),hash(pc+13.))-.5)*.6; float pr=.05+.13*hash(pc+21.), pd=length((pf-po)*vec2(1.,1.3))+(f1-.5)*.05; float sown=step(mix(.86,.62,road),ph)*(1.-st)*(1.-snow), peb=sown*smoothstep(pr,pr*.75,pd)*nr; soil*=1.-.14*nr*sown*smoothstep(pr*1.7,pr,pd)*(1.-peb); soil=mix(soil,mix(soil,vec3(.34,.31,.28),.55)*(.86+.4*f1),peb*.8); bmp+=peb*.016; }
      // Roads: packed earth with two worn tracks, a lighter middle, and ragged grassy edges
      if(road>.002){ float worn=smoothstep(.75,1.,rp.r); vec3 dirt=mix(vec3(.2,.135,.08),vec3(.38,.285,.175),n1*.75+worn*.3); dirt=mix(dirt,base*.62,max(max(sand,snow)*.75,.25+.6*smoothstep(-.02,.08,base.b-base.g))); soil=mix(soil,dirt*(.82+.3*vn(wx*7.)),road*.94); bmp-=road*.09*worn; }
      // Trees, walls and boulders darken the ground they stand on
      soil*=1.-min(.62,rp.g*.7);
      diffuseColor.rgb=soil;
      float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1)); vec3 ash=mix(vec3(lum),vec3(.62,.5,.78)*lum,.7)*.82; float gg=smoothstep(.2,.85,gl+(n1-.5)*.35);
      diffuseColor.rgb=mix(diffuseColor.rgb,ash*.92,gg*.66); diffuseColor.rgb*=cloud(vWP.xz);`);
  };
  {
    const M = 48, cn = N / M;
    for (let cz = 0; cz < cn; cz++) for (let cx = 0; cx < cn; cx++) {
      const pos = [], nor = [], cc = [], idx = []; let top = -99, sea = null;
      for (let k = 0; k <= M; k++) for (let i = 0; i <= M; i++) {
        const gi = cx * M + i, gk = cz * M + k, x = gi * CELL - HALF, z = gk * CELL - HALF, h = at(gi, gk), sx = (at(gi + 1, gk) - at(gi - 1, gk)) / (2 * CELL), sz = (at(gi, gk + 1) - at(gi, gk - 1)) / (2 * CELL), l = Math.hypot(sx, 1, sz);
        top = Math.max(top, h); pos.push(x, h, z); nor.push(-sx / l, 1 / l, -sz / l);
        const deep = h < -22 && sx === 0 && sz === 0, g = deep && sea ? sea : paint(x, z, h, far(sx, sz)); /* The sea bed is all one color */ if (deep) { if (sea) col.copy(sea.col); else sea = { grass: g.grass, col: col.clone() }; } cc.push(col.r, col.g, col.b); mask[gk * (N + 1) + gi] = g.grass * 255; const c3 = C4.copy(col).convertLinearToSRGB(); { const o = (gk * (N + 1) + gi) * 4; turf[o] = c3.r * 255; turf[o + 1] = c3.g * 255; turf[o + 2] = c3.b * 255; turf[o + 3] = cold(x, z) * 255; }
        if (gi < N && gk < N) { const o = (gk * N + gi) * 4, sh = G.clamp(1 + (sx + sz) * -0.55, 0.55, 1.35); if (h < 0) c3.setRGB(0.2, 0.45 + Math.max(-0.2, h * 0.02), 0.62 + Math.max(-0.2, h * 0.015)); img.data[o] = c3.r * 255 * (h < 0 ? 1 : sh); img.data[o + 1] = c3.g * 255 * (h < 0 ? 1 : sh); img.data[o + 2] = c3.b * 255 * (h < 0 ? 1 : sh); img.data[o + 3] = 255; }
        if (i < M && k < M) { const a = k * (M + 1) + i, b = a + 1, c = a + M + 1, d = c + 1; idx.push(a, c, b, c, d, b); }
      }
      if (top < -22) continue;
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new T.Float32BufferAttribute(cc, 3)); g.setIndex(idx);
      const m = new T.Mesh(g, groundMat); m.receiveShadow = true; m.castShadow = top > 20; scene.add(m);
    }
    pctx.putImageData(img, 0, 0); W.picture = pic; mTex.needsUpdate = tTex.needsUpdate = true;
  }

  // ---- Water ----
  const waterMat = new T.ShaderMaterial({
    uniforms: U, transparent: true, side: T.DoubleSide, vertexShader: "varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }",
    fragmentShader: GLSL + SKY + `varying vec3 vP; uniform vec3 uFog,uLight; uniform float uFogD; uniform vec4 uBlast;
      float wv(vec2 p,float t){ return vn(p*.16+vec2(t*.22,t*.1))*1.5+vn(p.yx*.41-vec2(t*.3,-t*.12))*.62+vn(p*1.07+vec2(-t*.42,t*.5))*.27+vn(p.yx*2.6+t*.7)*.1; }
      void main(){ vec2 h=huv(vP.xz); float inside=step(0.,h.x)*step(h.x,1.)*step(0.,h.y)*step(h.y,1.); float d=mix(24.,-texture2D(uHeight,h).r,inside); float gl=texture2D(uGloom,wuv(vP.xz)).r;
      float t=uTime; vec2 p=vP.xz; float far=length(cameraPosition-vP), flat1=1./(1.+far*.012), e=.12+far*.004; float a0=wv(p,t); vec3 n=normalize(vec3((a0-wv(p+vec2(e,0.),t))/e*.55*flat1,1.,(a0-wv(p+vec2(0.,e),t))/e*.55*flat1));
      vec3 v=normalize(cameraPosition-vP); float f=.03+.97*pow(clamp(1.-abs(dot(v,n)),0.,1.),5.); vec3 r=reflect(-v,n); r.y=abs(r.y)+.015; r=normalize(r);
      vec3 c=mix(vec3(.13,.46,.42),vec3(.015,.115,.2),smoothstep(0.,7.,d)); c+=vec3(.02,.12,.1)*smoothstep(.9,1.7,a0); c=mix(c,vec3(.05,.045,.09),gl*.6); c*=uLight*.62;
      vec3 sk=skyc(r); vec4 cl=clouds(r,0.); sk=mix(sk,cl.rgb,cl.a*.85); c=mix(c,sk,f*.92);
      float gi=pow(max(0.,dot(r,uSun)),420.)*6.+pow(max(0.,dot(r,uSun)),40.)*.22; c+=uSunC*gi*(1.-uG*.8);
      float edge=d+sin(t*.9+vn(p*.25)*8.)*.22, lace=vn(p*1.9+t*.25)*.6+vn(p*5.1-t*.4)*.4; float foam=max(smoothstep(.55,.05,edge)*.9,smoothstep(.16,.0,abs(edge-.75-lace*.35))*.55)*smoothstep(.25,.6,lace+smoothstep(.4,0.,edge)*.6); c=mix(c,vec3(.92,.96,1.)*uLight*.5,foam*.85);
      float fd=length(cameraPosition-vP)*uFogD; c=mix(uFog,c,exp(-fd*fd));
      gl_FragColor=vec4(c,max(max(mix(.45,.96,smoothstep(0.,5.,d)),f),max(foam*.9,smoothstep(6.,10.,d)))); 
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  const water = new T.Mesh(new T.PlaneGeometry(14000, 14000), waterMat); water.rotation.x = -Math.PI / 2; scene.add(water);

  // ---- Grass: two patches that follow you, planted by the shader. A thick one close by, and a wide one that thins into the color of the field ----
  const makeGrass = (count) => {
    const g = new T.InstancedBufferGeometry(), v = [], tip = [], idx = [], n = [], r = G.rng(12);
    for (let b = 0; b < 4; b++) { const a = b * 1.7 + r(), c = Math.cos(a), s = Math.sin(a), ox = (r() - 0.5) * 0.34, oz = (r() - 0.5) * 0.34, H = 0.36 + r() * 0.26, w = 0.016 + r() * 0.007, L = 0.1 + r() * 0.13, at = v.length / 3; for (const [k, h, l] of [[1, 0, 0], [0.8, 0.55, 0.3], [0, 1, 1]]) for (const e of k ? [-1, 1] : [0]) { v.push(ox + c * w * k * e - s * L * l, H * h, oz + s * w * k * e + c * L * l); tip.push(h); n.push(-s * 0.35, 1, c * 0.35); } idx.push(at, at + 1, at + 2, at + 1, at + 3, at + 2, at + 2, at + 3, at + 4); }
    g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); g.setAttribute("tip", new T.Float32BufferAttribute(tip, 1)); g.setIndex(idx);
    const o = new Float32Array(count * 4), q = G.rng(5); for (let i = 0; i < o.length; i++) o[i] = q();
    g.setAttribute("seed", new T.InstancedBufferAttribute(o, 4)); g.instanceCount = count; return g;
  };
  const grassMat = (R, wide) => { const m = new T.MeshLambertMaterial({ side: T.DoubleSide }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uR: R });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + GLSL + CLOUD + "attribute vec4 seed; attribute float tip; uniform vec4 uBlast; uniform vec3 uCenter,uCam; uniform float uR; varying vec3 vC;").replace("#include <begin_vertex>", `
      vec2 p=seed.xy*uR*2.; p=mod(p-uCenter.xz+uR,2.*uR)-uR+uCenter.xz; vec2 hu=huv(p); float h=texture2D(uHeight,hu).r; float m=texture2D(uMask,hu).r; float gl=texture2D(uGloom,wuv(p)).r; vec4 rd=texture2D(uRoad,wuv(p)); m*=1.-smoothstep(.12,.5,rd.r);
      vec2 q=p-uCenter.xz; float dist=length(q), n0=vn(p*.19), patchy=smoothstep(.25,.65,vn(p*.07)*.7+n0*.3), live=1.-smoothstep(.25,.85,gl), edge=smoothstep(uR,uR*${wide ? ".45" : ".7"},dist);
      float s=smoothstep(.2,.55,m)*(.45+.55*m)*edge*(.6+.65*seed.z)*mix(.6,.75+.5*patchy,live); if(seed.w>mix(.55,1.,live)*(.35+.65*smoothstep(.1,.5,m))) s=0.;
      float a=seed.z*6.28; mat2 rm=mat2(cos(a),-sin(a),sin(a),cos(a)); vec3 v=position; v.xz=rm*v.xz; float cd=distance(uCam,vec3(p.x,h,p.y)); v.xz*=(1.+cd*${wide ? ".028" : ".012"})*mix(1.,1.1,s); v.y*=1.+${wide ? ".12" : "0."}; v*=s*1.08;
      // Blades right in front of the camera lie down, so they never hide the fight
      v.y*=mix(.25,1.,smoothstep(1.2,3.6,cd));
      float gust=vn(p*.045+vec2(uTime*.55,uTime*.2)), w=sin(uTime*1.7+p.x*.16+p.y*.11)*.4+sin(uTime*3.4+p.x*.6+p.y*.4)*.16+gust*1.5; float bend=tip*tip*s; v.xz+=bend*vec2(.2,.11)*w; v.y-=bend*gust*.06;
      float near=smoothstep(1.,.15,dist)*step(abs(uCenter.y-h),1.); v.xz+=normalize(q+.001)*tip*near*.4; v.y*=1.-near*.6; vec2 bq=p-uBlast.xy; float bl=length(bq); float bk=uBlast.w*smoothstep(uBlast.z,uBlast.z*.55,bl)*step(.02,s); v.xz+=bq/(bl+.01)*tip*bk*.6; v.y*=1.-bk*.72;
      vec3 turf=texture2D(uTurf,hu).rgb*mix(.84,1.16,n0)*mix(vec3(.9,.98,.86),vec3(1.1,1.03,.9),vn(p*.047+20.)); float lum=dot(turf,vec3(.3,.6,.1)); turf=mix(turf,mix(vec3(lum),vec3(.62,.5,.78)*lum,.7)*.8,(1.-live)*.7);
      vec3 c=turf*mix(.55,1.08,tip)*(.85+.3*seed.w); c=mix(c,turf*vec3(1.22,1.1,.85),tip*step(.8,seed.w)*.8); c=mix(turf*.74,c,edge); vC=c*cloud(p)*(1.-min(.6,rd.g*.6)); vec3 transformed=vec3(p.x+v.x,h+v.y-.02,p.y+v.z);`)
      .replace("#include <beginnormal_vertex>", "vec3 objectNormal=normalize(normal);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vC;").replace("#include <color_fragment>", "diffuseColor.rgb=vC;").replace("#include <normal_fragment_begin>", "float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;");
  }; m.customProgramCacheKey = () => "grass" + wide; return m; };
  U.uR2 = { value: 100 }; const lawns = [[U.uR, 0], [U.uR2, 1]].map(([R, wide]) => { const m = new T.Mesh(makeGrass(1), grassMat(R, wide)); m.frustumCulled = false; m.receiveShadow = true; scene.add(m); return m; });
  W.setGrass = (n) => { lawns.forEach((m, i) => { m.geometry.dispose(); m.geometry = makeGrass(Math.round(n * (i ? 0.45 : 0.55))); }); };

  // ---- Trees and rocks ----
  const g = G.geo, FL = G.flora, FM = FL.materials(U, GLSL), kinds = FL.kinds, spread = {};
  {
    const r = G.rng(99), cells = {}, clear = (x, z) => pads.every((p) => Math.hypot(x - p.x, z - p.z) > (p.site ? p.r + 4 : p.r > 20 ? 30 : 17)) && Math.hypot(x - G.FINAL.x, z - G.FINAL.z) > 48 && roads.dist(x, z) > 4.6;
    W.trees = []; const U0 = (v) => Math.min(v, 1.4);
    const spots = [...G.DOORS.map((d) => [d.x, d.z, 10, 0.5])]; for (let i = 0; i < 104000; i++) {
      const x = (r() - 0.5) * SIZE * 0.96, z = (r() - 0.5) * SIZE * 0.96, h = ground(x, z), q = r(), sz = r();
      if (h < 1.8 || steep(x, z) > 0.8 || !clear(x, z)) continue;
      const mt = cold(x, z) > 0.72, ms = x < -320 && !mt, fw = x > 230 && z < 190 && !mt, wood = G.fbm(x * 0.008 + 90, z * 0.008) + (fw ? 0.55 : 0) - (ms ? 0.25 : 0) + (sz - 0.5) * 0.12;
      let k = null;
      if (q < 0.075) k = ms ? "redrock" : "rock"; else if (wood > 0.06 && q < 0.055 + S(0.06, 0.3, wood) * 0.85) k = mt ? (h > 30 ? "snowpine" : "pine") : ms ? (sz > 0.75 ? "dead" : "cactus") : h < 4.2 ? (sz > 0.5 ? "willow" : "elm") : fw ? (q < 0.45 ? "pine" : q < 0.6 ? "oak" : q < 0.68 ? "elm" : "birch") : G.fbm(x * 0.006 + 20, z * 0.006 + 7) > 0.24 ? "maple" : q < 0.42 ? "pine" : q < 0.58 ? "oak" : q < 0.68 ? "elm" : "birch"; else if (q > 0.978) k = ms ? "cactus" : mt ? (sz > 0.6 ? "dead" : "pine") : h < 5 ? "willow" : sz > 0.8 ? "maple" : sz > 0.4 ? "pine" : "oak"; if (k === "rock" && (h > 32 && mt)) k = "snowrock";
 { const g2 = G.REGIONS.find((d) => Math.hypot(x - d.x, z - d.z) + (sz - 0.5) * 90 < d.r * 0.88); if (g2) { const n = G.fbm(x * 0.012 + 40, z * 0.012, 2), t = q < 0.05; k = { glass: q < 0.32 + n * 0.5 ? "shard" : t ? "rock" : null, caps: q < 0.34 + n * 0.5 ? "cap" : q > 0.93 ? "pine" : null, dunes: q < 0.05 ? "redrock" : q > 0.9 && n > 0 ? "palm" : q > 0.985 ? "cactus" : null, bloom: q < 0.34 + n * 0.7 ? "blossom" : q > 0.95 ? "birch" : null, ash: q < 0.16 ? "basalt" : q > 0.92 ? "burnt" : null, ice: q < 0.12 ? "ice" : q > 0.84 ? "snowpine" : q > 0.81 ? "snowrock" : null, storm: q < 0.1 ? "rock" : q < 0.2 + n * 0.5 ? (h > 44 ? "snowpine" : "pine") : q > 0.975 ? "dead" : null, fen: q < 0.12 + n * 0.3 ? "willow" : q > 0.9 ? "dead" : q > 0.87 ? "rock" : null, amber: q < 0.4 + n * 0.8 ? (sz > 0.55 ? "aspen" : sz > 0.3 ? "rowan" : "maple") : q > 0.95 ? "pine" : q > 0.92 ? "rock" : null, spring: q < 0.05 ? "rock" : q > 0.965 ? "dead" : q > 0.955 ? "pine" : null }[g2.id]; if (!k && q > 0.5 && q < 0.535) k = { glass: "geode", caps: "log", dunes: "ribs", ash: "vent", ice: "whale", bloom: "menhir", storm: "menhir", fen: "log", amber: "stump", spring: "mound" }[g2.id]; } else if (!k && q > 0.964 && h > 4) k = sz < 0.45 ? "log" : sz < 0.75 ? "menhir" : "stump"; }
      if (!k || G.REGIONS.some((d) => Math.hypot(x - d.spot.x, z - d.spot.z) < d.spot.r + 3)) continue;
      const s = k.includes("rock") ? 0.6 + sz * sz * 2.4 : FL.solid[k] ? 0.9 + r() * 0.7 : 0.85 + sz * 0.8, key = k + "|" + Math.floor(x / 192) + "|" + Math.floor(z / 192);
      const it = [x, h - 0.1, z, s, r() * 6.28]; (cells[key] ||= []).push(it); const at = Math.floor(x / 48) + "|" + Math.floor(z / 48); (spread[at] ||= []).push([k, it]);
      if (k.includes("rock")) sp.add(x, h - 1, z, s * 1.7, 1 + s * 1, s * 1.7, { rock: true });
      else if (FL.solid[k]) { const [w, tall, off = 0] = FL.solid[k], c = Math.cos(it[4]), n = Math.sin(it[4]); for (const o of off ? [-off, 0, off] : [0]) sp.add(x + c * o * s, h - 1, z - n * o * s, w * s, 1 + tall * s, w * s, { rock: true }); }
      else { const wide = { shard: 0.95, basalt: 1.35, ice: 0.95 }[k] || 0.55; sp.add(x, h - 1, z, U0(wide * s), 1 + 3 * s, U0(wide * s), { tree: true }); if (!["cactus", "shard", "basalt", "ice", "cap", "dead"].includes(k)) W.trees.push([x, h, z]); spots.push([x, z, 3.4 * s, 0.42]); }
      if (FL.solid[k] || k.includes("rock")) spots.push([x, z, 1.9 * s, 0.5]);
    }
    U.uRoad.value = roads.picture(SIZE, spots);
    const m = new T.Matrix4(), q = new T.Quaternion(), up = G.v3(0, 1, 0);
    for (const key in cells) { const list = cells[key], im = new T.InstancedMesh(kinds[key.split("|")[0]].far, FM.far, list.length); list.forEach(([x, y, z, s, a], i) => im.setMatrixAt(i, m.compose(G.v3(x, y, z), q.setFromAxisAngle(up, a), G.v3(s, s, s)))); im.computeBoundingSphere(); scene.add(im); }
    // The detailed ones: only those round the player, laid out afresh every few steps
    const layer = (geos, mat, shade, n) => { const o = {}; for (const k in geos) { const im = new T.InstancedMesh(geos[k].near || geos[k], mat, n); im.customDepthMaterial = shade; im.count = 0; im.frustumCulled = false; im.castShadow = im.receiveShadow = true; im.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(im); o[k] = im; } return o; };
    const big = layer(kinds, FM.near, FM.shade, 700), low = layer(FL.small, FM.low, FM.lowShade, 260), tidy = (l) => { for (const k in l) l[k].count = 0; }, put = (im, [x, y, z, s, a]) => { if (im.count < im.instanceMatrix.count) im.setMatrixAt(im.count++, m.compose(G.v3(x, y, z), q.setFromAxisAngle(up, a), G.v3(s, s, s))); };
    // What grows on the ground, square by square. The same square always grows the same things
    const SOIL = { glass: ["shardlet", "shardlet", "pebbles", "bell"], caps: ["shrooms", "fern", "shrooms", "fern", "bell"], dunes: ["tuft", "tuft", "pebbles", "bones"], bloom: ["pinks", "rosebush", "daisy", "pinks", "hedge"], ash: ["embers", "embers", "tuft"], ice: ["pebbles", "shardlet"], storm: ["heather", "heather", "pebbles", "tuft"], fen: ["reed", "reed", "fern", "shrooms", "reed"], amber: ["goldfern", "goldfern", "shrooms", "bush", "tuft"], spring: ["pebbles", "tuft", "pebbles"] }, squares = new Map(), square = (i, k) => {
      const key = i * 9973 + k; let l = squares.get(key); if (l) return l; l = []; squares.set(key, l); if (squares.size > 4000) squares.clear(); const r = G.rng(((i * 73856093) ^ (k * 19349663)) >>> 0), n = 1 + Math.floor(r() * 4), cx = (i + 0.5) * 8, cz = (k + 0.5) * 8, reg = G.REGIONS.find((d) => Math.hypot(cx - d.x, cz - d.z) < d.r * 0.88), mood = G.fbm(cx * 0.02 + 5, cz * 0.02, 2);
      for (let j = 0; j < n; j++) { const x = (i + r()) * 8, z = (k + r()) * 8, h = ground(x, z), p = r(), sz = r(), a = r() * 6.28; if (h < 1.1 || steep(x, z) > 0.75 || !clear(x, z)) continue; const mt = cold(x, z) > 0.72, ms = x < -320 && !mt; let pool = reg ? SOIL[reg.id] : h < 2.6 ? ["reed", "reed", "pebbles"] : ms ? ["tuft", "tuft", "pebbles", "poppy"] : mt ? (h > 28 ? ["pebbles"] : ["fern", "pebbles", "bell"]) : mood > 0.15 ? ["fern", "bush", "fern", "shrooms", "hedge"] : mood > -0.1 ? ["daisy", "bush", "poppy", "hedge", "daisy"] : ["poppy", "bell", "daisy", "bush"]; l.push([pool[Math.floor(p * pool.length)], [x, h - 0.03, z, 0.75 + sz * 0.7, a]]); } return l; };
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
    const p = new T.Mesh(new T.CircleGeometry(1, 40), G.portal(0xa04dff)); p.renderOrder = 4; /* Over the clouds behind it */ p.scale.set(1.65 * big, 2.55 * big, 1); p.position.set(x, y + 3.35 * big, z - 2 * big); scene.add(p);
    const beam = new T.Mesh(new T.CylinderGeometry(7 * big, 2.2 * big, 260, 20, 1, true), beamMat(0x3c1266, true)); beam.position.set(x, y + 130, z - 2 * big); beam.frustumCulled = false; scene.add(beam);
    const light = new T.Mesh(new T.CylinderGeometry(0.35 * big, 1.3 * big, 46, 16, 1, true), beamMat(0x8a6a34, false)); light.position.set(x, y + 23, z - 2 * big); scene.add(light);
    // Something to stop at, right in the opening, so you end up standing where you can use the door
    const shut = sp.add(x, y - 0.5, z - 2 * big, 3.4 * big, 6.6 * big, 0.7 * big, { thin: true }); return { p, beam, light, m, shut };
  };
  for (const d of G.DOORS) d.site = stone(d.x, d.y, d.z);
  W.final = stone(G.FINAL.x, ground(G.FINAL.x, G.FINAL.z), G.FINAL.z - 14, 2.1);
  W.final.boxes = sp.boxes.slice(-8); G.LAST.y = ground(G.FINAL.x, G.FINAL.z) + 0.8; // his steps are taller
  W.refresh = () => {
    for (const d of G.DOORS) { const s = d.site; s.shut.solid = d.state !== "dormant"; s.p.visible = d.state !== "dormant"; s.p.material.uniforms.c.value.set(d.state === "open" ? 0x9b3dff : 0xffc45a); s.p.material.uniforms.k.value = d.state === "open" ? 1 : 0.35; s.beam.visible = d.state === "open" && d.found; s.light.visible = d.state === "sealed"; }
    const f = W.final, on = G.story.final !== "hidden"; f.m.visible = on; f.p.visible = on; for (const b of f.boxes) b.solid = on; f.beam.visible = G.story.final === "open"; f.light.visible = G.story.final === "sealed"; f.p.material.uniforms.c.value.set(G.story.final === "sealed" ? 0xffc45a : 0xff2d5e);
    W.retarget();
  };

  roads.build(W);

  // ---- Light, sky and weather ----
  const sun = (W.sun = new T.DirectionalLight(0xffffff, 3)), hemi = (W.hemi = new T.HemisphereLight(0xffffff, 0x556044, 1)); scene.add(sun, sun.target, hemi);
  G.shadowed = (l, r = 48) => { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); const c = l.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 260; l.shadow.bias = -0.0008; l.shadow.normalBias = 0.14; };
  G.shadowed(sun); scene.fog = new T.FogExp2(0xffffff, 0.002);
  const sky = new T.Mesh(new T.SphereGeometry(1800, 32, 20), new T.ShaderMaterial({
    uniforms: U, side: T.BackSide, depthWrite: false, fog: false, vertexShader: "varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: GLSL + SKY + `varying vec3 d; uniform vec3 uFog;
      void main(){ vec3 n=normalize(d); vec3 c=skyc(n); float s=max(0.,dot(n,uSun)); c+=uSunC*smoothstep(.99925,.9996,s)*mix(9.,2.4,uNight)*(1.-uG*.9);
      if(uNight>.01&&n.y>0.){ vec3 an=abs(n); vec2 q=n.xz/(n.y+.35)*70.; vec2 id=floor(q); float h=hash(id); vec2 o=vec2(hash(id+3.),hash(id+8.))*.6+.2; float tw=.6+.4*sin(uTime*(1.+h*3.)+h*40.); c+=step(.93,h)*smoothstep(.16,.0,length(fract(q)-o))*(h-.92)*14.*uNight*(1.-uG)*tw*smoothstep(0.,.25,n.y); float mw=vn(n.xz/(n.y+.4)*3.+vec2(2.,7.))*smoothstep(.35,.0,abs(n.x*.7+n.z*.6)); c+=vec3(.1,.11,.2)*mw*uNight*(1.-uG)*.6; }
      vec4 cl=clouds(n,1.); c=mix(c,cl.rgb,cl.a); c=mix(uFog,c,smoothstep(.0,.13,n.y)); // The haze over the sea climbs a little way up the sky, so there's no line between them
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  })); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  const RN = 900, rp = new Float32Array(RN * 6), rg = new T.BufferGeometry(); rg.setAttribute("position", new T.BufferAttribute(rp, 3));
  const drops = [...Array(RN)].map(() => [G.rand(-22, 22), G.rand(0, 24), G.rand(-22, 22)]), rainLines = new T.LineSegments(rg, new T.LineBasicMaterial({ color: 0xaab4d8, transparent: true, opacity: 0.4, fog: false })); rainLines.frustumCulled = false; scene.add(rainLines);

  const K = { top: C2(0x2a66b8), hor: C2(0xb3d0e2), dusk: C2(0xf0a066), dTop: C2(0x4b5f9e), nTop: C2(0x0a1230), nHor: C2(0x2a3f68), gTop: C2(0x1c1730), gHor: C2(0x57496a), sunDay: C2(0xfff0d2), sunLow: C2(0xffa050), moon: C2(0x8fa8e6) }, a1 = new T.Color(), a2 = new T.Color();
  let tick = 0;
  // Up here it snows, and never rains
  W.white = (p) => { const q = G.regionAt(p.x, p.z); return q ? q.id === "ice" || (q.id === "storm" && p.y > 62) : cold(p.x, p.z) > 0.9 && p.y > (p.z < -330 ? 16 : 40); };
  W.update = (dt, cam, focus) => {
    G.blight?.sky(dt);
    U.uTime.value += dt; U.uBlast.value.w *= Math.exp(-2.6 * dt); if (!G.tweak.still) W.time = (W.time + dt / 1000) % 1;
    if ((tick += dt) > 0.1) { const f = 1 - Math.exp(-0.35 * tick), px = gTex.image.data; for (let i = 0; i < gloom.length; i++) { gloom[i] += (aim[i] - gloom[i]) * f; px[i] = gloom[i] * 255; } gTex.needsUpdate = true; tick = 0; }
    // Days are long and nights are short
    const day = W.time < 0.76 ? (W.time / 0.76) * Math.PI : Math.PI + ((W.time - 0.76) / 0.24) * Math.PI, el = Math.sin(day), L = S(-0.12, 0.25, el), low = 1 - S(0.08, 0.5, Math.abs(el));
    const g = (W.g = G.damp(W.g ?? 0.5, { clear: 0, dark: 0.95 }[G.tweak.sky] ?? W.gloomAt(focus.x, focus.z), 1.2, dt));
    a1.copy(K.nTop).lerp(K.top, L).lerp(K.dTop, low * 0.6); U.uTop.value.copy(a1).lerp(K.gTop, g * 0.92).multiplyScalar(0.35 + 0.65 * L + 0.25 * (1 - g));
    a2.copy(K.nHor).lerp(K.hor, L).lerp(K.dusk, low * 0.75 * (el > -0.1 ? 1 : 0.2)); U.uHor.value.copy(a2).lerp(K.gHor, g * 0.85).multiplyScalar(0.45 + 0.55 * L);
    U.uG.value = g; U.uNight.value = 1 - L;
    const up = el > -0.03, az = Math.cos(day) * (up ? 1 : -1); U.uSun.value.set(az * 0.85, Math.abs(el) * 0.95 + 0.12, 0.42).normalize();
    a1.copy(up ? K.sunDay : K.moon).lerp(K.sunLow, up ? low * 0.8 : 0); const force = (up ? 4.4 * S(-0.03, 0.25, el) : 1.7) * (1 - g * 0.62);
    W.bolt = Math.max(0, W.bolt - dt * 3); sun.color.copy(a1); sun.intensity = force + 0.05; U.uSunC.value.copy(a1).multiplyScalar(force / 3.8);
    hemi.color.copy(U.uHor.value).lerp(C2(0xffffff), 0.35); hemi.groundColor.set(0x5b5340); hemi.intensity = 0.72 + 0.62 * L + W.bolt * 3 + g * 0.25;
    U.uLight.value.copy(a1).multiplyScalar(force * 0.42).add(a2.copy(hemi.color).multiplyScalar(hemi.intensity * 0.5));
    const under = cam.position.y < 0, haze = G.lerp(0.0014, 0.0062, S(0.3, 0.95, g)) + (1 - L) * 0.0006, /* High up, he's above the worst of it, and can still see the land */ fogD = under ? 0.05 : G.lerp(haze, Math.min(haze, 0.002), S(60, 260, cam.position.y)) + (G.light?.far ? 1.05 / G.light.far : 0);
    U.uFogD.value = under ? fogD : G.damp(U.uFogD.value, fogD, 2, dt); U.uFog.value.copy(under ? a1.set(0x0f4a5c) : U.uHor.value); if (!under) { const q = G.regionAt(cam.position.x, cam.position.z); W.tint = G.damp(W.tint || 0, q ? 0.3 : 0, 1.2, dt); if (q) (W.tone ||= new T.Color()).set(q.rim); if (W.tint > 0.01) U.uFog.value.lerp(a1.copy(W.tone).multiplyScalar(0.35 + 0.65 * G.clamp(U.uLight.value.g / 1.5)), W.tint); } scene.fog.color.copy(U.uFog.value); scene.fog.density = U.uFogD.value;
    // Mist lies in the low ground early and late, and near an open door
    W.mist = 0.0004 + 0.0042 * low * S(-0.25, 0.05, el) * (1 - g) + 0.003 * g + 0.0012 * (1 - L);
    G.air.rimC.value.copy(U.uSunC.value).multiplyScalar(0.9); G.air.rimD.value.copy(U.uSun.value).transformDirection(cam.matrixWorldInverse);
    // Move the shadows in whole texels, or their edges crawl
    const t = (sun.shadow.camera.right * 2) / sun.shadow.mapSize.x, fx = Math.round(focus.x / t) * t, fz = Math.round(focus.z / t) * t; sun.target.position.set(fx, focus.y, fz); sun.position.set(fx, focus.y, fz).addScaledVector(U.uSun.value, 120);
    sky.position.copy(cam.position); water.position.set(cam.position.x, 0, cam.position.z); U.uCenter.value.copy(focus); U.uCam.value.copy(cam.position); U.uWho.value.copy(focus).setY(focus.y + 1.1).applyMatrix4(cam.matrixWorldInverse); if (G.mode === "title") U.uWho.value.z = 0; W.plant(focus.x, focus.z);
    const loud = G.regionAt(focus.x, focus.z)?.id === "storm" && G.tweak.sky !== "clear"; /* It never quite clears over the Fells */ W.wet = G.damp(W.wet, Math.max(S(0.5, 0.8, g), loud ? 0.62 : 0), 0.6, dt); rainLines.material.opacity = W.wet * 0.42; rainLines.visible = W.wet > 0.03 && !under && !W.white(focus);
    if (rainLines.visible) { const c = cam.position; drops.forEach((p, i) => { p[1] -= dt * 26; if (p[1] < -8) { p[0] = G.rand(-22, 22); p[2] = G.rand(-22, 22); p[1] += 30; } const o = i * 6, x = c.x + p[0], z = c.z + p[2]; rp[o] = x; rp[o + 1] = c.y + p[1]; rp[o + 2] = z; rp[o + 3] = x + 0.06; rp[o + 4] = c.y + p[1] + 0.65; rp[o + 5] = z; }); rg.attributes.position.needsUpdate = true; }
    if ((g > 0.72 || loud) && W.wet > 0.5 && Math.random() < dt * (loud ? 0.09 : 0.05)) { W.bolt = 1; G.audio.play("thunder"); }
  };
})();

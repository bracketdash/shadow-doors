// The map's own model of the island: the shape and color of the land, roads, rivers and bridges, and nothing else. No trees, grass or houses, so it opens at once.
"use strict";
(() => {
  const T = THREE, W = G.world, U = Math, STEP = 9.6, n = U.round(W.SIZE / STEP), scene = (G.chart = new T.Scene()), HAZE = new T.Color(0x9fc0d2), pos = [], nor = [], idx = [];
  // One sheet, coarser than the real land, and flat where there's water
  for (let k = 0; k <= n; k++) for (let i = 0; i <= n; i++) { const x = i * STEP - W.SIZE / 2, z = k * STEP - W.SIZE / 2, s = W.slope(x, z), l = U.hypot(s.x, 1, s.z); pos.push(x, U.max(0, W.ground(x, z)), z); nor.push(-s.x / l, 1 / l, -s.z / l); if (i < n && k < n) { const a = k * (n + 1) + i, c = a + n + 1; idx.push(a, c, a + 1, c, c + 1, a + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const { uGloom, uHeight, uMask, uRoad, uTurf, uTime } = W.U, mat = new T.ShaderMaterial({ uniforms: { uGloom, uHeight, uMask, uRoad, uTurf, uTime, haze: { value: HAZE } },
    vertexShader: "varying vec3 p, n; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",
    fragmentShader: W.GLSL + `varying vec3 p, n; uniform vec3 haze; void main(){
      vec2 h2=huv(p.xz); float inside=step(0.,h2.x)*step(h2.x,1.)*step(0.,h2.y)*step(h2.y,1.), h=mix(-24.,texture2D(uHeight,h2).r,inside), far=length(cameraPosition-p);
      vec3 c=texture2D(uTurf,h2).rgb*1.25; float gl=texture2D(uGloom,wuv(p.xz)).r, lum=dot(c,vec3(.3,.6,.1));
      c=mix(c,vec3(.34,.25,.15),smoothstep(.3,.7,texture2D(uRoad,wuv(p.xz)).r)*.85); c=mix(c,mix(vec3(lum),vec3(.62,.5,.78)*lum,.7)*.8,smoothstep(.2,.85,gl)*.66);
      c*=.5+.62*max(0.,dot(normalize(n),normalize(vec3(-.5,.75,-.4))));
      float w=fwidth(h/8.)*1.2; c*=mix(.8,1.,smoothstep(0.,w,.5-abs(fract(h/8.+.4)-.5)));
      vec3 sea=mix(vec3(.12,.42,.5),vec3(.05,.2,.33),smoothstep(0.,14.,-h)); float aa=fwidth(h)+.02; c=mix(sea,c,smoothstep(-aa,aa,h)); c=mix(c,vec3(.75,.88,.9),smoothstep(.55+aa,0.,abs(h+.35))*.45);
      float md=far/3400.; gl_FragColor=vec4(mix(c,haze,1.-exp(-md*md*md)),1.);
      #include <colorspace_fragment>
    }` });
  scene.background = HAZE; scene.add(new T.Mesh(g, mat));
  const sea = new T.Mesh(new T.PlaneGeometry(14000, 14000), mat); sea.rotation.x = -U.PI / 2; sea.position.y = -1; scene.add(sea);
  const wood = new T.MeshBasicMaterial({ color: 0x8a6a48 }); for (const b of G.roads.bridges) { const m = new T.Mesh(new T.BoxGeometry(b.b - b.a, 0.6, b.w * 2.4), wood); m.position.set((b.a + b.b) / 2, U.max(b.ya, b.yb) + b.rise * 0.5, b.z); scene.add(m); }
  // main.js draws it once while loading, all of it, so nothing is left to prepare the first time it's opened
  for (const m of scene.children) m.frustumCulled = false;
})();

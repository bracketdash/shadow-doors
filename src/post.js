// The finish on the picture: glow round bright things, richer color, darker corners, and a cold tint when a perfect dodge slows the shades.
"use strict";
(() => {
  const T = THREE, R = () => G.renderer, X = (G.post = { on: true, slow: 0, hit: 0 }); let main = null, chain = [], w = 0, h = 0;
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new T.BufferGeometry(); tri.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const V = "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }", mat = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: "varying vec2 v; " + f, depthTest: false, depthWrite: false });
  // Shrink, keeping only what's bright the first time
  const down = mat({ t: { value: null }, p: { value: new T.Vector2() }, first: { value: 0 } }, `uniform sampler2D t; uniform vec2 p; uniform float first; vec3 s(vec2 o){ vec3 q=texture2D(t,v+o*p).rgb; return any(isnan(q))?vec3(0.):clamp(q,0.,12.); }
    void main(){ vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625; if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.95,2.1,l); } gl_FragColor=vec4(c,1.); }`);
  const up = mat({ t: { value: null }, p: { value: new T.Vector2() }, k: { value: 1 } }, `uniform sampler2D t; uniform vec2 p; uniform float k; vec3 s(vec2 o){ return texture2D(t,v+o*p).rgb; } void main(){ vec3 c=s(vec2(0.))*4.+(s(vec2(-1.,0.))+s(vec2(1.,0.))+s(vec2(0.,-1.))+s(vec2(0.,1.)))*2.+s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)); gl_FragColor=vec4(c/16.*k,1.); }`); up.blending = T.AdditiveBlending; up.transparent = true;
  const last = mat({ t: { value: null }, b: { value: null }, slow: { value: 0 }, hit: { value: 0 }, rage: { value: 0 }, a: { value: 1 } }, `uniform sampler2D t,b; uniform float slow,hit,rage,a;
    void main(){ vec2 q=v-.5; float r=dot(q*vec2(1.,.8),q*vec2(1.,.8)); vec2 o=q*r*(.002+hit*.035+slow*.02); vec3 c=vec3(texture2D(t,v-o).r,texture2D(t,v).g,texture2D(t,v+o).b); c+=texture2D(b,v).rgb*.62;
      if(any(isnan(c))) c=vec3(0.); float l=dot(c,vec3(.25,.65,.1)); c=mix(vec3(l),c,1.2-slow*.8); c=mix(c,c*vec3(.72,.95,1.3),slow*.8); c*=mix(vec3(.94,.97,1.08),vec3(1.05,1.01,.95),smoothstep(.05,.9,l)); c*=1.-r*(.75+slow*1.1); c+=vec3(1.,.5,.08)*rage*smoothstep(.12,.5,r)*.3;
      gl_FragColor=vec4(max(c,0.),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`);
  const mesh = new T.Mesh(tri, last), scene = new T.Scene(); mesh.frustumCulled = false; scene.add(mesh); const pass = (m, to) => { mesh.material = m; R().setRenderTarget(to); R().render(scene, cam); };
  X.size = () => { const s = R().getDrawingBufferSize(new T.Vector2()); if (s.x === w && s.y === h) return; w = s.x; h = s.y; main?.dispose(); for (const c of chain) c.dispose(); main = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4 }); chain = []; let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); chain.push(new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, depthBuffer: false })); } };
  X.render = (s, c) => {
    const r = R(); if (!X.on || !G.settings.quality) { r.setRenderTarget(null); r.render(s, c); return; } X.size(); r.setRenderTarget(main); r.render(s, c);
    const auto = r.autoClear, sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; let src = main; chain.forEach((q, i) => { down.uniforms.t.value = src.texture; down.uniforms.p.value.set(1 / src.width, 1 / src.height); down.uniforms.first.value = i ? 0 : 1; pass(down, q); src = q; });
    r.autoClear = false; for (let i = chain.length - 1; i > 0; i--) { up.uniforms.t.value = chain[i].texture; up.uniforms.p.value.set(1 / chain[i].width, 1 / chain[i].height); up.uniforms.k.value = 0.85; pass(up, chain[i - 1]); } r.autoClear = auto;
    const u = last.uniforms; u.t.value = main.texture; u.b.value = chain[0].texture; u.slow.value = X.slow; u.hit.value = X.hit; u.rage.value = X.rage || 0; pass(last, null); r.shadowMap.autoUpdate = sh;
  };
  X.pulse = (k) => { X.hit = Math.max(X.hit, k); };
  X.update = (dt) => { const P = G.player, play = G.mode === "play"; X.slow = G.damp(X.slow, play && G.slowFoe > 0.15 ? 1 : 0, 12, dt); X.hit = G.damp(X.hit, play ? Math.max(G.cam.punch, G.hud.flash) : 0, 14, dt); X.rage = G.damp(X.rage || 0, play && P.rage > 0 ? 1 : 0, 5, dt); };
})();

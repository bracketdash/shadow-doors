// The finish on the picture: glow round bright things, richer color, darker corners, and a cold tint when a perfect dodge slows the shades.
"use strict";
(() => {
  const T = THREE, R = () => G.renderer, X = (G.post = { on: true, slow: 0, hit: 0 }); let main = null, chain = [], shade = [], w = 0, h = 0;
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new T.BufferGeometry(); tri.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const V = "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }", mat = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: "varying vec2 v; " + f, depthTest: false, depthWrite: false });
  // One pixel that isn't a number would spread through the glow and turn the whole picture black. isnan() can be optimized away, so look at the bits
  const BAD = "bool bad(vec3 q){ return any(equal(floatBitsToUint(q)&uvec3(0x7f800000u),uvec3(0x7f800000u))); }";
  // Shadow in the creases: where feet meet the floor, under ledges, between stones
  const ao = mat({ d: { value: null }, cam: { value: new T.Vector4() }, px: { value: new T.Vector2() } }, `uniform sampler2D d; uniform vec4 cam; uniform vec2 px; float zz(vec2 u){ float q=textureLod(d,u,0.).x; return cam.x*cam.y/(cam.y-q*(cam.y-cam.x)); } vec3 at(vec2 u){ float z=zz(u); return vec3((u*2.-1.)*cam.zw*z,-z); }
    void main(){ vec3 p=at(v); float z=-p.z; if(z>70.){ gl_FragColor=vec4(1.); return; } vec3 n=normalize(cross(dFdx(p),dFdy(p))); if(bad(n)){ gl_FragColor=vec4(1.); return; }
      float a=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))), r=min(.09,.42/(z*cam.w)), s=0.; for(int i=0;i<12;i++){ float k=(float(i)+.5)/12.; float q=a+float(i)*2.4; vec2 u=v+vec2(cos(q)*cam.w/cam.z,sin(q))*r*sqrt(k); vec3 e=at(clamp(u,vec2(0.),vec2(1.)))-p; s+=max(0.,dot(e,n)-.015-z*.0022)/(dot(e,e)+.03); }
      gl_FragColor=vec4(mix(clamp(1.-s*.052,0.,1.),1.,smoothstep(35.,70.,z)),z/70.,0.,1.); }`.replace("void main", BAD + "\n    void main"));
  const soft = mat({ t: { value: null }, p: { value: new T.Vector2() } }, `uniform sampler2D t; uniform vec2 p; void main(){ vec2 c=texture2D(t,v).xy; float s=c.x, w=1.; for(int x=-2;x<=2;x++) for(int y=-2;y<=2;y++){ vec2 q=textureLod(t,v+vec2(x,y)*p,0.).xy; float k=max(0.,1.-abs(q.y-c.y)*70.); s+=q.x*k; w+=k; } gl_FragColor=vec4(s/w,c.y,0.,1.); }`);
  // Shrink, keeping only what's bright the first time
  const down = mat({ t: { value: null }, p: { value: new T.Vector2() }, first: { value: 0 } }, `uniform sampler2D t; uniform vec2 p; uniform float first; ${BAD} vec3 s(vec2 o){ vec3 q=texture2D(t,v+o*p).rgb; return bad(q)?vec3(0.):clamp(q,0.,12.); }
    void main(){ vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625; if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.95,2.1,l); } gl_FragColor=vec4(c,1.); }`);
  const up = mat({ t: { value: null }, p: { value: new T.Vector2() }, k: { value: 1 } }, `uniform sampler2D t; uniform vec2 p; uniform float k; vec3 s(vec2 o){ return texture2D(t,v+o*p).rgb; } void main(){ vec3 c=s(vec2(0.))*4.+(s(vec2(-1.,0.))+s(vec2(1.,0.))+s(vec2(0.,-1.))+s(vec2(0.,1.)))*2.+s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)); gl_FragColor=vec4(c/16.*k,1.); }`); up.blending = T.AdditiveBlending; up.transparent = true;
  const last = mat({ t: { value: null }, b: { value: null }, o: { value: null }, oc: { value: 0 }, slow: { value: 0 }, hit: { value: 0 }, rage: { value: 0 }, a: { value: 1 } }, `uniform sampler2D t,b,o; uniform float slow,hit,rage,a,oc; ${BAD}
    void main(){ vec2 q=v-.5; float r=dot(q*vec2(1.,.8),q*vec2(1.,.8)); vec2 of=q*r*(.002+hit*.035+slow*.02); vec3 c=vec3(texture2D(t,v-of).r,texture2D(t,v).g,texture2D(t,v+of).b); if(bad(c)) c=vec3(0.); c=min(c,vec3(60.)); if(oc>.5){ float k=mix(texture2D(o,v).x,1.,smoothstep(1.2,3.,max(c.r,max(c.g,c.b)))); c*=mix(vec3(.2,.17,.3),vec3(1.),k); } c+=texture2D(b,v).rgb*.62;
      float l=dot(c,vec3(.25,.65,.1)); c=mix(vec3(l),c,1.2-slow*.8); c=mix(c,c*vec3(.72,.95,1.3),slow*.8); c*=mix(vec3(.94,.97,1.08),vec3(1.05,1.01,.95),smoothstep(.05,.9,l)); c*=1.-r*(.75+slow*1.1); c+=vec3(1.,.5,.08)*rage*smoothstep(.12,.5,r)*.3;
      gl_FragColor=vec4(max(c,0.),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`);
  const mesh = new T.Mesh(tri, last), scene = new T.Scene(); mesh.frustumCulled = false; scene.add(mesh); const pass = (m, to) => { mesh.material = m; R().setRenderTarget(to); R().render(scene, cam); };
  X.fresh = () => { w = 0; };
  X.size = () => { const s = R().getDrawingBufferSize(new T.Vector2()); if (s.x === w && s.y === h) return; w = s.x; h = s.y; main?.depthTexture?.dispose(); main?.dispose(); for (const c of [...chain, ...shade]) c.dispose(); main = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) }); shade = [0, 1].map(() => new T.WebGLRenderTarget(Math.max(2, w >> 1), Math.max(2, h >> 1), { depthBuffer: false })); chain = []; let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); chain.push(new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, depthBuffer: false })); } };
  X.render = (s, c) => {
    const r = R(); if (!X.on || !G.settings.quality) { r.setRenderTarget(null); r.render(s, c); return; } X.size(); r.setRenderTarget(main); r.render(s, c);
    const auto = r.autoClear, sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; if (G.settings.quality > 1) { const th = Math.tan((c.fov * Math.PI) / 360); ao.uniforms.d.value = main.depthTexture; ao.uniforms.cam.value.set(c.near, c.far, th * c.aspect, th); pass(ao, shade[0]); soft.uniforms.t.value = shade[0].texture; soft.uniforms.p.value.set(1 / shade[0].width, 1 / shade[0].height); pass(soft, shade[1]); } last.uniforms.o.value = shade[1].texture; last.uniforms.oc.value = G.settings.quality > 1 ? 1 : 0; let src = main; chain.forEach((q, i) => { down.uniforms.t.value = src.texture; down.uniforms.p.value.set(1 / src.width, 1 / src.height); down.uniforms.first.value = i ? 0 : 1; pass(down, q); src = q; });
    r.autoClear = false; for (let i = chain.length - 1; i > 0; i--) { up.uniforms.t.value = chain[i].texture; up.uniforms.p.value.set(1 / chain[i].width, 1 / chain[i].height); up.uniforms.k.value = 0.85; pass(up, chain[i - 1]); } r.autoClear = auto;
    const u = last.uniforms; u.t.value = main.texture; u.b.value = chain[0].texture; u.slow.value = X.slow; u.hit.value = X.hit; u.rage.value = X.rage || 0; pass(last, null); r.shadowMap.autoUpdate = sh;
  };
  X.pulse = (k) => { X.hit = Math.max(X.hit, k); };
  X.update = (dt) => { const P = G.player, play = G.mode === "play"; X.slow = G.damp(X.slow, play && G.slowFoe > 0.15 ? 1 : 0, 12, dt); X.hit = G.damp(X.hit, play ? Math.max(G.cam.punch, G.hud.flash) : 0, 14, dt); X.rage = G.damp(X.rage || 0, play && P.rage > 0 ? 1 : 0, 5, dt); };
})();

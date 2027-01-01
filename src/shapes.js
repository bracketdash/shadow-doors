// Tools for bodies: smooth tubes and shells, sculpted heads, and a surface that can be skin, cloth, leather, bone or metal.
"use strict";
(() => {
  const T = THREE, U = Math, g = G.geo, made = {}, once = (k, f) => (made[k] ||= f());
  const mesh = (pos, idx) => { const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals(); return q; };
  const pw = (v, e) => U.sign(v) * U.abs(v) ** (2 / e);
  // A shell through rings: [y, half width, half depth, x, z, squareness]. folds(angle, k) can push it in and out
  g.loft = (key, rings, seg = 20, folds) => once(`L${key},${seg}`, () => {
    const pos = [], idx = [], n = rings.length, flip = rings[n - 1][0] < rings[0][0]; rings.forEach(([y, rx, rz = rx, cx = 0, cz = 0, e = 2], i) => { for (let j = 0; j < seg; j++) { const a = (j / seg) * U.PI * 2, f = folds ? folds(a, i / (n - 1)) : 1; pos.push(cx + rx * f * pw(U.cos(a), e), y, cz + rz * f * pw(U.sin(a), e)); } });
    const tri = (a, b, c) => (flip ? idx.push(a, c, b) : idx.push(a, b, c)); for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + ((j + 1) % seg); tri(a, a + seg, b); tri(b, a + seg, b + seg); }
    for (const [i, s] of [[0, 1], [n - 1, 0]]) { const r = rings[i], c = pos.length / 3; pos.push(r[3] || 0, r[0], r[4] || 0); for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + ((j + 1) % seg); s ? tri(c, a, b) : tri(c, b, a); } } return mesh(pos, idx);
  });
  // A ball pushed about: shape(x, y, z) takes a direction and gives a point
  g.sculpt = (key, shape, w = 30, h = 22) => once(`S${key},${w}`, () => { const pos = [...shape(0, 1, 0)], idx = []; for (let i = 1; i < h; i++) { const t = (i / h) * U.PI, y = U.cos(t), r = U.sin(t); for (let j = 0; j < w; j++) { const a = (j / w) * U.PI * 2; pos.push(...shape(r * U.cos(a), y, r * U.sin(a))); } } pos.push(...shape(0, -1, 0)); const last = pos.length / 3 - 1, at = (i, j) => 1 + (i - 1) * w + (j % w); for (let j = 0; j < w; j++) { idx.push(0, at(1, j + 1), at(1, j)); for (let i = 1; i < h - 1; i++) idx.push(at(i, j), at(i, j + 1), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)); idx.push(last, at(h - 1, j), at(h - 1, j + 1)); } return mesh(pos, idx); });
  // A tube along a curve. r: thickness at each point, thin: how flat it is, wide: which way the flat side faces
  g.tube = (pts, r, o = {}) => { const { seg = 7, n = 9, thin = 1, wide } = o; return once(`T${pts.flat().map((v) => U.round(v * 1e3)).join()}|${r}|${seg},${n},${thin},${wide}`, () => {
    const c = new T.CatmullRomCurve3(pts.map((p) => G.v3(...p)), false, "centripetal"), pos = [], idx = [], up = G.v3(...(wide || [0.13, 0.31, 0.94])), t = G.v3(), a = G.v3(), b = G.v3(), p = G.v3(); let side = null;
    for (let i = 0; i <= n; i++) { const u = i / n; c.getPoint(u, p); c.getTangent(u, t); if (!side || wide) side = up.clone(); a.copy(side).addScaledVector(t, -side.dot(t)); if (a.lengthSq() < 1e-6) a.set(1, 0, 0); a.normalize(); side = a.clone(); b.crossVectors(t, a); const k = u * (r.length - 1), q = U.min(r.length - 2, U.floor(k)), rad = U.max(0.0004, G.lerp(r[q], r[q + 1], k - q)); for (let j = 0; j < seg; j++) { const w = (j / seg) * U.PI * 2, x = U.cos(w) * rad, y = U.sin(w) * rad * thin; pos.push(p.x + a.x * x + b.x * y, p.y + a.y * x + b.y * y, p.z + a.z * x + b.z * y); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const q = i * seg + j, w = i * seg + ((j + 1) % seg); idx.push(q, w, q + seg, w, w + seg, q + seg); } for (const [i, s] of [[0, 0], [n, 1]]) { const m = pos.length / 3; c.getPoint(i / n, p); pos.push(p.x, p.y, p.z); for (let j = 0; j < seg; j++) { const q = i * seg + j, w = i * seg + ((j + 1) % seg); s ? idx.push(m, q, w) : idx.push(m, w, q); } } const m = mesh(pos, idx); m.sh = pos.filter((_, i) => i % 3 === 0).map((_, i) => (i < (n + 1) * seg ? U.floor(i / seg) / n : i === (n + 1) * seg ? 0 : 1)); return m; }); };

  // ---- Surfaces: color, roughness, metal, grain. mix fades one color into another by where it is ----
  // The third number picks the fine detail: 1 weave, 2 grain, 3 strands, 4 skin, 5 scratches
  const kinds = { skin: [0.55, 0, 0.4], cloth: [0.78, 0, 0.1], leather: [0.5, 0, 0.2], metal: [0.32, 0.55, 0.5], bone: [0.42, 0, 0.2], hair: [0.46, 0, 0.3], mane: [0.74, 0, 0.3], hide: [0.6, 0, 0.2], fur: [0.75, 0, 0.3], shell: [0.35, 0, 0], stone: [0.8, 0, 0], wet: [0.12, 0, 0], china: [0.22, 0, 0], ink: [0.36, 0, 0.6] };
  // With a third color, mix goes from 0 to 2
  G.surf = (c, kind = "skin", c2, by, c3) => ({ c, c2, by, c3, s: kinds[kind] });
  const merge = G.merge; G.merge = (parts, body) => { if (!body) return merge(parts); const out = merge(parts.map(([geo, c, ...p]) => [geo, c.s ? c.c : c, ...p])), P = out.attributes.position.array, C = out.attributes.color.array, S = new Float32Array(P.length), a = new T.Color(), b = new T.Color(); let i = 0; for (const [geo, c] of parts) { const n = geo.index ? geo.index.count : geo.attributes.position.count, s = c.s || kinds.skin; if (c.by) { a.set(c.c); b.set(c.c2); } for (let k = 0; k < n; k++, i++) { const o = i * 3; S[o] = s[0]; S[o + 1] = s[1]; S[o + 2] = geo.flat ? 1 : s[2]; if (c.by) { let w = c.by(P[o], P[o + 1], P[o + 2], geo.sh ? geo.sh[geo.index ? geo.index.array[k] : k] : 0); if (c.c3 !== undefined && w > 1) { a.set(c.c2); b.set(c.c3); w--; } else if (c.c3 !== undefined) { a.set(c.c); b.set(c.c2); } w = G.clamp(w); C[o] = G.lerp(a.r, b.r, w); C[o + 1] = G.lerp(a.g, b.g, w); C[o + 2] = G.lerp(a.b, b.b, w); } } } out.setAttribute("surf", new T.BufferAttribute(S, 3)); return body === "raw" ? out : G.light.slim(out); };
  // Like a painted toy: clean color, soft light, a gentle shine, and never black in the shade
  G.air = { rimC: { value: new T.Color(0) }, rimD: { value: G.v3(0, 1, 0) }, now: { value: 0 }, who: { value: G.v3(0, 0, 9) }, feet: { value: 0 }, edge: { value: G.settings.edges ? 1 : 0 } }; // Outside, the sun draws a bright edge round everyone
  // Shades get more: smooth black ink with light round the edges, stone with cracks that glow, scuffed armor, and feet that sink into shadow. foot is how high the ground is
  // solid: one that's a man in the dark, like the Doorwright. The rest are only shadows: no light falls on them or shines off them
  G.anim.skin = (rim = 0xbfd8ff, power = 0.35, shade = false, solid = false) => {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }), u = (m.userData.u = { rim: { value: new T.Color(rim).multiplyScalar(power) }, flash: { value: 0 }, fade: { value: new T.Color(0xffffff) }, foot: { value: 0 }, vein: { value: new T.Color(rim) }, tall: { value: 1 }, ...G.anim.loose() }); if (shade) m.defines = { ...m.defines, SHADE: 1, ...(solid ? {} : { SHADOW: 1 }) };
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u, G.air);
      s.vertexShader = G.anim.bend(s.vertexShader).replace("#include <common>", "#include <common>\nattribute vec3 surf; varying vec3 vS; varying vec3 vO; varying float vY;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvS=surf; vO=position;").replace("#include <project_vertex>", "vY=(modelMatrix*vec4(transformed,1.)).y;\n#include <project_vertex>");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 rim,fade,rimC,rimD; uniform float flash,foot,now,tall; uniform vec3 vein; varying vec3 vS; varying vec3 vO; varying float vY; uniform float edge; float lit2=0., sink=0., bm2=0.;\nfloat hs(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); } float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }")
      .replace("#include <color_fragment>", `#include <color_fragment>
        float kd=vS.z*10., far=clamp(1.4-length(fwidth(vO))*430.,0.,1.), broad=ns(vO*26.), bmp=0.; if(kd<.5||kd>5.5) bmp=0.; else if(kd<1.5){ bmp=(sin(vO.x*900.)*sin(vO.y*900.+vO.z*700.))*.5; diffuseColor.rgb*=.93+.13*broad+bmp*.05*far; } else if(kd<2.5){ bmp=ns(vO*210.)*1.6; float worn=smoothstep(.55,.8,ns(vO*38.)); diffuseColor.rgb*=.84+.26*broad; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.35+.012,worn*.45); } else if(kd<3.5){ bmp=ns(vO*vec3(260.,70.,90.))*1.5; diffuseColor.rgb*=.86+.26*ns(vO*vec3(190.,50.,60.)); } else if(kd<4.5){ diffuseColor.rgb*=.985+.03*broad; } else { bmp=ns(vO*vec3(300.,60.,300.))*.5; diffuseColor.rgb*=.82+.3*broad; }
        #ifdef SHADE
        { float px=length(fwidth(vO)), nr=clamp(1.7-px*55.,0.,1.), hide=max(step(3.5,kd)*step(kd,4.5),step(kd,.01)*step(.7,vS.x)), plate=step(4.5,kd)*step(kd,5.5)+step(kd,.01)*step(vS.x,.3); vec3 q=vO*tall;
          if(kd<5.6){ float bl=ns(q*8.+3.), fine=ns(q*34.), l0=dot(diffuseColor.rgb,vec3(.3,.59,.11)); diffuseColor.rgb=mix(vec3(l0)*vec3(.82,.74,1.05),diffuseColor.rgb,.84)*(.52+.42*bl+.3*(fine-.5)*nr);
            float line=abs(ns(q*vec3(11.,9.,11.)+7.)-.5), line2=abs(ns(q*vec3(23.,19.,23.)+1.)-.5), crk=(1.-smoothstep(.008,.05,line))*nr; float fcrk=(1.-smoothstep(.0,.06,line2))*nr;
            float pale=1.-.7*smoothstep(.45,.8,l0); diffuseColor.rgb*=1.-hide*(.6*crk+.22*fcrk)*pale; bm2=hide*(fine*.7-crk-fcrk*.3); lit2=hide*pale*nr*(1.-smoothstep(.0,.03,line))*smoothstep(.46,.62,ns(q*3.1+11.))*(.6+.4*sin(now*2.2+q.y*6.+q.x*3.));
            float sc=smoothstep(.72,.8,ns(vec3(q.x*5.+q.y*31.,q.y*4.-q.x*26.,q.z*9.)))*nr, dent=ns(q*13.+5.); diffuseColor.rgb*=1.+plate*(sc*.7-.25*dent); bm2+=plate*(dent*1.6+sc*.4); }
          float h=(vY-foot)/sqrt(tall); sink=1.-smoothstep(.02,.4+.16*ns(vec3(vO.xz*7.,now*.6)),h); if(kd<9.) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.01,.05),sink*.86); }
        #endif`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        if(far>.01){ vec3 qx=dFdx(-vViewPosition), qy=dFdy(-vViewPosition); vec3 r1=cross(qy,normal), r2=cross(normal,qx); float dt=dot(qx,r1); vec3 gr=sign(dt)*(dFdx(bmp)*r1+dFdy(bmp)*r2)*.0011*far; normal=normalize(abs(dt)*normal-gr); }
        #ifdef SHADE
        if(bm2!=0.){ vec3 qx=dFdx(-vViewPosition), qy=dFdy(-vViewPosition), r1=cross(qy,normal), r2=cross(normal,qx); float dt=dot(qx,r1); normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(bm2)*r1+dFdy(bm2)*r2)*.0042*sqrt(tall)); }
        #endif`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=vS.x;").replace("#include <metalnessmap_fragment>", "float metalnessFactor=vS.y;")
      .replace("#include <opaque_fragment>", `vec3 vd=normalize(vViewPosition); float fr=pow(clamp(1.-dot(normal,vd),0.,1.),3.); vec3 rv=reflect(-vd,normal); float sk=(vec4(rv,0.)*viewMatrix).y, up=(vec4(normal,0.)*viewMatrix).y; vec3 en=mix(vec3(.16,.13,.15),vec3(.72,.82,1.),smoothstep(-.3,.5,sk)); float gl=(1.-roughnessFactor)*(1.-roughnessFactor);
        outgoingLight+=diffuseColor.rgb*diffuseColor.rgb*(.13+.07*up); outgoingLight+=en*mix(vec3(.04+.35*fr),diffuseColor.rgb*1.5,vS.y)*(gl+vS.y*.3);
        if(kd>3.5&&kd<4.5) outgoingLight+=diffuseColor.rgb*vec3(.3,.07,.04)*(.35+fr); if(kd>2.5&&kd<3.5) outgoingLight+=diffuseColor.rgb*pow(clamp(1.-abs(up-.45)*2.6,0.,1.),2.)*.55; if(kd>.5&&kd<1.5) outgoingLight+=diffuseColor.rgb*fr*.5;
        outgoingLight+=rim*smoothstep(.1,.9,fr)*(.25+.75*smoothstep(-.4,.6,up))*.8; outgoingLight+=rimC*(.35+diffuseColor.rgb)*pow(clamp(1.-dot(normal,vd),0.,1.),2.2)*smoothstep(-.15,.75,dot(normal,rimD))*1.1; 
        #ifdef SHADE
        outgoingLight+=vein*vein*lit2*1.7*(1.-sink); if(kd>5.6){ float ed=1.-clamp(dot(normal,vd),0.,1.); outgoingLight+=vein*(.004+.09*ed*ed*ed)+vein*vein*.45*smoothstep(.62,1.,ed)*(.75+.25*sin(now*1.7+vO.y*tall*5.)); } outgoingLight+=vec3(.2,.06,.42)*sink*fr*1.1;
        #endif
        #ifdef SHADOW
        { float ed=1.-clamp(dot(normalize(vNormal),vd),0.,1.), near2=clamp(1.7-length(fwidth(vO))*55.,0.,1.); vec3 q=vO*tall;
          // The edges fray and drift upward
          if(kd<9.&&ed>.7+.62*ns(vec3(q.x*13.,q.y*8.-now*1.3,q.z*13.))+(1.-near2)) discard;
          float smoke=ns(vec3(q.x*4.5,q.y*3.-now*.55,q.z*4.5)); vec3 al=diffuseColor.rgb; float lum=dot(al,vec3(.3,.59,.11));
          outgoingLight=vec3(.0045,.003,.0095)*(.5+smoke)+mix(vec3(lum),al,.8)*vec3(.105,.09,.13)/(1.+lum*1.6)*(.55+.7*smoke);
          outgoingLight+=edge*vec3(.5,.42,.85)*smoothstep(.5,.85,ed)+rim*.17*ed*ed*ed*ed*(.4+.9*smoke)+vein*vein*lit2*1.7*(1.-sink); }
        #endif
        outgoingLight=mix(outgoingLight,fade*1.05,flash);\n#include <opaque_fragment>`); };
    return m;
  };
})();

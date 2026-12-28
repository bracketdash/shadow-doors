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
    for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const q = i * seg + j, w = i * seg + ((j + 1) % seg); idx.push(q, w, q + seg, w, w + seg, q + seg); } for (const [i, s] of [[0, 0], [n, 1]]) { const m = pos.length / 3; c.getPoint(i / n, p); pos.push(p.x, p.y, p.z); for (let j = 0; j < seg; j++) { const q = i * seg + j, w = i * seg + ((j + 1) % seg); s ? idx.push(m, q, w) : idx.push(m, w, q); } } return mesh(pos, idx); }); };

  // ---- Surfaces: color, roughness, metal, grain. mix fades one color into another by where it is ----
  const kinds = { skin: [0.5, 0, 0], cloth: [0.72, 0, 0], leather: [0.5, 0, 0], metal: [0.32, 0.45, 0], bone: [0.42, 0, 0], hair: [0.42, 0, 0], hide: [0.6, 0, 0], fur: [0.75, 0, 0], shell: [0.35, 0, 0], stone: [0.8, 0, 0], wet: [0.12, 0, 0], china: [0.22, 0, 0] };
  G.surf = (c, kind = "skin", c2, by) => ({ c, c2, by, s: kinds[kind] });
  const merge = G.merge; G.merge = (parts, body) => { if (!body) return merge(parts); const out = merge(parts.map(([geo, c, ...p]) => [geo, c.s ? c.c : c, ...p])), P = out.attributes.position.array, C = out.attributes.color.array, S = new Float32Array(P.length), a = new T.Color(), b = new T.Color(); let i = 0; for (const [geo, c] of parts) { const n = geo.index ? geo.index.count : geo.attributes.position.count, s = c.s || kinds.skin; if (c.by) { a.set(c.c); b.set(c.c2); } for (let k = 0; k < n; k++, i++) { const o = i * 3; S[o] = s[0]; S[o + 1] = s[1]; S[o + 2] = geo.flat ? 1 : 0; if (c.by) { const w = G.clamp(c.by(P[o], P[o + 1], P[o + 2])); C[o] = G.lerp(a.r, b.r, w); C[o + 1] = G.lerp(a.g, b.g, w); C[o + 2] = G.lerp(a.b, b.b, w); } } } out.setAttribute("surf", new T.BufferAttribute(S, 3)); return out; };
  // Like a painted toy: clean color, soft light, a gentle shine, and never black in the shade
  G.anim.skin = (rim = 0xbfd8ff, power = 0.35) => {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }), u = (m.userData.u = { rim: { value: new T.Color(rim).multiplyScalar(power) }, flash: { value: 0 }, fade: { value: new T.Color(0xffffff) } });
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 surf; varying vec3 vS; varying vec3 vO;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvS=surf; vO=position;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 rim,fade; uniform float flash; varying vec3 vS; varying vec3 vO;")
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=vS.x;").replace("#include <metalnessmap_fragment>", "float metalnessFactor=vS.y;")
      .replace("#include <opaque_fragment>", `vec3 vd=normalize(vViewPosition); float fr=pow(clamp(1.-dot(normal,vd),0.,1.),3.); vec3 rv=reflect(-vd,normal); float sk=(vec4(rv,0.)*viewMatrix).y, up=(vec4(normal,0.)*viewMatrix).y; vec3 en=mix(vec3(.16,.13,.15),vec3(.72,.82,1.),smoothstep(-.3,.5,sk)); float gl=(1.-roughnessFactor)*(1.-roughnessFactor);
        outgoingLight+=diffuseColor.rgb*diffuseColor.rgb*(.13+.07*up); outgoingLight+=en*mix(vec3(.04+.35*fr),diffuseColor.rgb*1.5,vS.y)*(gl+vS.y*.3);
        outgoingLight+=rim*smoothstep(.1,.9,fr)*.7; outgoingLight=mix(outgoingLight,fade*1.05,flash);\n#include <opaque_fragment>`); };
    return m;
  };
})();

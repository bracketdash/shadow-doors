// Bodies and how they move. A pose is a list of numbers. A clip is a few poses with times. Attacks are drawn by saying where
// the staff is and which way it points, and the arms reach for it by themselves.
"use strict";
(() => {
  const T = THREE, U = Math, A = (G.anim = {}), g = G.geo;
  // ---- Poses ----
  const GROUP = { hips: 3, torso: 3, head: 3, legL: 5, legR: 5, armL: 4, armR: 4, p: 3, d: 3 }, SOLO = ["bob", "tilt", "roll", "yaw", "flip", "side", "z", "wR", "wL", "pl", "st", "gR", "gL"], AT = {}; let N = 0;
  for (const k of SOLO) AT[k] = N++; for (const k in GROUP) { AT[k] = N; N += GROUP[k]; }
  A.AT = AT; A.size = N;
  A.set = (a, o) => { for (const k in o) { const v = o[k], i = AT[k]; if (typeof v === "number") a[i] = v; else for (let n = 0; n < v.length; n++) a[i + n] = v[n]; } return a; };
  A.pose = (o, base = A.GUARD) => A.set(base ? base.slice() : new Float32Array(N), o);
  // Legs: hip forward, twist, out, knee (negative bends), foot. Arms: forward, twist, out, elbow. p is the staff's grip and d where its tip points, both from the waist. wR, wL: how much each hand holds it. pl: feet stay on the ground.
  A.GUARD = null; A.GUARD = A.pose({ pl: 1, wR: 1, wL: 1, torso: [-0.14, -0.35, 0], hips: [0, -0.2, 0], head: [0.08, 0.5, 0], legL: [0.42, 0, -0.14, -0.62, 0.2], legR: [-0.2, 0, 0.16, -0.5, 0.35], armL: [0.3, 0, -0.3, 0.6], armR: [0.3, 0, 0.3, 0.6], p: [0.05, 0.16, -0.3], d: [-0.35, 0.55, -0.75] });
  // Left for right
  A.mirror = (a) => { const o = a.slice(); for (const k of ["roll", "yaw", "side"]) o[AT[k]] *= -1; for (const k of ["hips", "torso", "head"]) { o[AT[k] + 1] *= -1; o[AT[k] + 2] *= -1; } for (const [l, r, n] of [["legL", "legR", 5], ["armL", "armR", 4]]) for (let i = 0; i < n; i++) { const s = i === 1 || i === 2 ? -1 : 1; o[AT[l] + i] = a[AT[r] + i] * s; o[AT[r] + i] = a[AT[l] + i] * s; } o[AT.p] *= -1; o[AT.d] *= -1; o[AT.wR] = a[AT.wL]; o[AT.wL] = a[AT.wR]; return o; };
  const EASE = { s: (u) => u * u * (3 - 2 * u), o: (u) => 1 - (1 - u) ** 3, i: (u) => u * u, l: (u) => u };
  // Each key builds on the one before: [time 0 to 1, what changes, ease]
  A.clip = (dur, keys, meta = {}, base = A.GUARD) => { let last = base; const k = keys.map(([t, o, e = "s"]) => [t, (last = A.pose(o, last)), EASE[e]]), c = { dur, keys: k, ...meta }; c.flip = { ...c, keys: k.map(([t, a, e]) => [t, A.mirror(a), e]), mirrored: true }; return c; };
  A.at = (c, t, out) => { const k = c.keys; let i = 0; while (i < k.length - 1 && t > k[i + 1][0]) i++; const a = k[i], b = k[U.min(i + 1, k.length - 1)], u = b === a ? 0 : b[2](G.clamp((t - a[0]) / (b[0] - a[0]))); for (let n = 0; n < N; n++) out[n] = a[1][n] + (b[1][n] - a[1][n]) * u; return out; };

  // ---- Characters are banded light, a bright rim, and a dark outline ----
  const line = (A.ink = new T.MeshBasicMaterial({ color: 0x1a1028, side: T.BackSide })); line.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 surf;").replace("#include <begin_vertex>", "vec3 transformed=position+normal*mix(.0045,.0022,step(.28,surf.z)*step(surf.z,.32))*(1.-step(.9,surf.z));"); };
  A.skin = (rim = 0xbfd8ff, power = 0.35) => { const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G.steps }), u = (m.userData.u = { rim: { value: new T.Color(rim).multiplyScalar(power) }, flash: { value: 0 }, fade: { value: new T.Color(0xffffff) } }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 rim,fade; uniform float flash;").replace("#include <opaque_fragment>", "float rr=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.); outgoingLight+=rim*smoothstep(.25,.7,rr); outgoingLight=mix(outgoingLight,fade*1.05,flash);\n#include <opaque_fragment>"); }; return m; };

  // ---- A body. parts(add) fills in the look: add(joint, geometry, color, x, y, z, rx, ry, rz, sx, sy, sz) ----
  const DOWN = G.v3(0, -1, 0), UP = G.v3(0, 1, 0), t1 = G.v3(), t2 = G.v3(), t3 = G.v3(), t4 = G.v3(), q1 = new T.Quaternion(), e1 = new T.Euler();
  const made0 = {};
  G.rig = (o) => {
    const S = { hip: 0.82, thigh: 0.38, shin: 0.4, chest: 0.4, wide: 0.23, arm: 0.27, neck: 0.52, stance: 0.1, scale: 1, line: true, ...o.size }, root = new T.Group(), body = new T.Group(), spin = new T.Group(), inner = new T.Group(); root.add(body); body.add(spin); spin.position.y = S.hip + 0.1; spin.add(inner); inner.position.y = -S.hip - 0.1; root.scale.setScalar(S.scale);
    const j = {}, J = (n, p, x, y, z) => { const q = (j[n] = new T.Group()); q.position.set(x, y, z); p.add(q); return q; };
    J("hips", inner, 0, S.hip, 0); J("torso", j.hips, 0, 0.05, 0); J("head", j.torso, 0, S.neck, S.headZ || 0); J("lids", j.head, 0, 0, 0);
    for (const [n, s] of [["L", -1], ["R", 1]]) { J("arm" + n, j.torso, S.wide * s, S.chest, S.armZ || 0); J("fore" + n, j["arm" + n], 0, -S.arm, 0); J("hand" + n, j["fore" + n], 0, -S.arm, 0); J("leg" + n, j.hips, S.stance * s, -0.02, 0); J("shin" + n, j["leg" + n], 0, -S.thigh, 0); J("foot" + n, j["shin" + n], 0, -S.shin, 0); }
    if (o.flaps) for (const n of ["skFL", "skFR", "skBL", "skBR"]) J(n, j.hips, 0, 0, 0);
    const made = o.key && (made0[o.key] ||= {}), merge = (n, l) => (made ? (made[n] ||= G.merge(l, true)) : G.merge(l, true)), list = {}, mat = A.skin(o.rim, o.rimPower, o.shade), shine = {}; o.parts((n, ...p) => (list[n] ||= []).push(p), (n, ...p) => (shine[n] ||= []).push(p));
    const hang = (n, geo, m, cast) => { const q = new T.Mesh(geo, m); q.castShadow = cast; q.receiveShadow = cast; (j[n] || inner).add(q); return q; };
    for (const n in list) { const geo = merge(n, list[n]); hang(n, geo, mat, true); if (S.line) hang(n, geo, line, false); }
    const glowMat = new T.MeshBasicMaterial({ vertexColors: true }); glowMat.color.setScalar(o.bright || 1.6); for (const n in shine) hang(n, merge("*" + n, shine[n]), glowMat, false);
    if (o.shade) { mat.userData.u.tall.value = S.scale; j.head.scale.setScalar(o.headK || 1); }
    const R = { root, body, spin, inner, j, mat, glowMat, S, weapon: null, back: false, now: A.GUARD.slice(), from: A.GUARD.slice(), age: 9, fade: 0.1, sq: 0, sqv: 0, grip: [0.13, -0.24] };
    const sway = (R.sway = [0, 0]), legLen = (a, i) => { const x = a[i], k = x + a[i + 3]; return (S.thigh * U.cos(x) + S.shin * U.cos(k)) * U.cos(a[i + 2]); };
    const reach = (n, x, y, z, w, out) => { // Bend one arm so its hand is at x, y, z
      const arm = j["arm" + n], fore = j["fore" + n]; t1.set(x, y, z).sub(arm.position); const L = S.arm, l = G.clamp(t1.length(), 0.08, L * 1.985); t1.normalize(); const h = U.sqrt(U.max(0, L * L - (l * l) / 4)); t2.set(out, -0.8, 0.35); t2.addScaledVector(t1, -t2.dot(t1)).normalize(); t3.copy(t1).multiplyScalar(l / 2).addScaledVector(t2, h).normalize(); t4.copy(t1).multiplyScalar(l).addScaledVector(t3, -L).normalize();
      q1.setFromUnitVectors(DOWN, t3); arm.quaternion.slerp(q1, w); t4.applyQuaternion(q1.invert()); q1.setFromUnitVectors(DOWN, t4); fore.quaternion.slerp(q1, w);
    };
    R.apply = (a) => {
      const V = (k) => a[AT[k]], rot = (n, i) => j[n].rotation.set(a[i], a[i + 1], a[i + 2], "YXZ"), drop = S.hip - 0.02 - U.max(legLen(a, AT.legL), legLen(a, AT.legR));
      body.position.set(0, V("bob") - (drop - 0.04) * V("pl"), V("z")); body.rotation.set(V("tilt"), V("yaw"), V("roll"), "YXZ"); spin.rotation.set(V("flip"), 0, V("side"));
      inner.position.y = -S.hip - 0.1 + (R.lift || 0); rot("hips", AT.hips); rot("torso", AT.torso); rot("head", AT.head);
      for (const n of ["L", "R"]) { const l = AT["leg" + n], r = AT["arm" + n]; rot("leg" + n, l); j["shin" + n].rotation.x = a[l + 3]; j["foot" + n].rotation.x = a[l + 4]; rot("arm" + n, r); j["fore" + n].rotation.set(a[r + 3], 0, 0); }
      // The coat's panels are pushed by whichever leg is behind them
      if (o.flaps) for (const [n, s] of [["L", -1], ["R", 1]]) { const l = AT["leg" + n], x = U.min(a[l], 1.4), out = G.clamp(a[l + 2] * 0.75, -0.5, 0.5); j["skF" + n].rotation.set(U.max(x * 0.92, -0.06) + sway[0], 0, out + sway[1]); j["skB" + n].rotation.set(U.min(x * 0.9, 0.08) - U.abs(a[l + 2]) * 0.1 + sway[0], 0, out + sway[1]); }
      const w = R.weapon; if (!w) return; if (R.back) { if (w.parent !== j.torso) j.torso.add(w); w.position.set(0.05, S.chest * 0.45, 0.24); t1.set(0.62, 0.78, 0.05).normalize(); w.quaternion.setFromUnitVectors(UP, t1); return; }
      const K = S.arm / 0.27, wr = V("wR"), wl = V("wL"), p = AT.p, d = AT.d; t1.set(a[d], a[d + 1], a[d + 2]); if (t1.lengthSq() < 1e-4) t1.set(0, 1, 0); t1.normalize(); let dx = t1.x, dy = t1.y, dz = t1.z; const gr = R.grip[0] + V("gR"), gl = R.grip[1] + V("gL");
      // A free hand carries the staff where the arm puts it
      e1.set(a[AT.armR], a[AT.armR + 1], a[AT.armR + 2], "YXZ"); t2.set(0, -S.arm, 0); t3.set(0, -S.arm, 0).applyAxisAngle(t4.set(1, 0, 0), a[AT.armR + 3]).add(t2).applyEuler(e1).add(j.armR.position); const held = U.max(wr, wl, V("st")), px = G.lerp(t3.x - dx * gr, a[p] * K, held), py = G.lerp(t3.y - dy * gr, a[p + 1] * K, held), pz = G.lerp(t3.z - dz * gr, a[p + 2] * K, held);
      // With feet on the floor, neither end goes through it
      if (V("pl") > 0.5) { j.torso.updateWorldMatrix(true, false); const e = j.torso.matrixWorld.elements, s = U.hypot(e[1], e[5], e[9]) || 1, ux = e[1] / s, uy = e[5] / s, uz = e[9] / s, y0 = (ux * px + uy * py + uz * pz) + (e[13] - root.position.y) / s, now = ux * dx + uy * dy + uz * dz, top = w.tip || 1.06, lo = G.clamp((0.05 - y0) / top, -1, 0.9), hi = G.clamp((y0 - 0.05) / 0.76, -0.9, 1), to = G.clamp(now, lo, U.max(lo, hi)); if (U.abs(to - now) > 0.002) { let hx = dx - ux * now, hy = dy - uy * now, hz = dz - uz * now, l = U.hypot(hx, hy, hz); if (l < 0.02) { hx = 0; hy = -uz; hz = uy; l = 1; if (hz > 0) { hy = uz; hz = -uy; } } const c = U.sqrt(1 - to * to) / l; dx = ux * to + hx * c; dy = uy * to + hy * c; dz = uz * to + hz * c; } }
      if (wr > 0.01) reach("R", px + dx * gr, py + dy * gr, pz + dz * gr, wr, 0.75); if (wl > 0.01) reach("L", px + dx * gl, py + dy * gl, pz + dz * gl, wl, -0.75);
      if (w.parent !== j.torso) j.torso.add(w); w.position.set(px, py, pz); w.quaternion.setFromUnitVectors(UP, t1.set(dx, dy, dz));
      // Standing on the staff: its foot stays put, and the body goes wherever that puts it
      const st = V("st"); if (st > 0.001) { w.updateWorldMatrix(true, false); root.worldToLocal(w.localToWorld(t1.set(0, -0.78, 0))); body.position.addScaledVector(t1, -st); }
    };
    // Start fading from wherever the body is now into something new
    R.cut = (fade = 0.08) => { R.from.set(R.now); for (const k of ["yaw", "flip", "side"]) R.from[AT[k]] = G.wrap(R.from[AT[k]]); R.age = 0; R.fade = fade; };
    R.show = (target, dt) => { R.age += dt; const w = R.fade > 0 ? G.clamp(R.age / R.fade) : 1, k = w * w * (3 - 2 * w); for (let i = 0; i < N; i++) R.now[i] = R.from[i] + (target[i] - R.from[i]) * k; R.apply(R.now); if (list.lids) { R.blink = (R.blink ?? 2) - dt; if (R.blink < 0) R.blink = G.rand(1.6, 4.5); j.lids.visible = R.blink < 0.11; } // Squash and stretch, on a spring
      R.sqv += (-R.sq * 420 - R.sqv * 22) * dt; R.sq = G.clamp(R.sq + R.sqv * dt, -0.4, 0.4); root.scale.set(S.scale * (1 - R.sq * 0.55), S.scale * (1 + R.sq), S.scale * (1 - R.sq * 0.55)); };
    R.flash = (v, c) => { mat.userData.u.flash.value = v; if (c !== undefined) mat.userData.u.fade.value.set(c); };
    return R;
  };

  // ---- Moves everyone shares ----
  // One leg through a whole stride: hip, knee and foot as it lands, takes the weight, pushes off, kicks up behind, drives forward and reaches
  const STRIDE = [[0, 0.58, -0.32, -0.02], [0.12, 0.16, -0.58, 0.42], [0.27, -0.55, -0.26, 0.18], [0.4, -0.5, -1.35, -0.45], [0.54, 0.35, -2.05, -0.3], [0.7, 1.2, -1.65, 0.15], [0.86, 1.08, -0.62, 0.15]];
  const stride = (t, n) => { t -= U.floor(t); const m = STRIDE.length; let i = m - 1; while (i > 0 && STRIDE[i][0] > t) i--; const at = (j) => { const w = U.floor(j / m), q = STRIDE[j - w * m]; return [q[0] + w, q[n]]; }, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), h = c[0] - b[0], u = (t - b[0]) / h, m1 = ((c[1] - a[1]) / (c[0] - a[0])) * h, m2 = ((d[1] - b[1]) / (d[0] - b[0])) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * c[1] + (u3 - u2) * m2; };
  A.run = (a, ph, k, o = {}) => { // k: 0 standing to 1 running. sprint: 0 to 1 more, flat out with the staff trailing
    const p = ph / (2 * U.PI), z = o.sprint || 0, s = U.cos(ph), hk = 0.35 + 0.65 * k + z * 0.12, kk = 0.3 + 0.7 * k; for (const [n, t] of [["L", p], ["R", p + 0.5]]) { const i = AT["leg" + n]; a[i] = stride(t, 1) * hk + z * 0.06; a[i + 1] = 0; a[i + 2] = n === "L" ? -0.03 : 0.03; a[i + 3] = U.min(-0.06, stride(t, 2) * kk); a[i + 4] = stride(t, 3) * kk; }
    // In the air between one foot and the next
    const fly = U.max(0, U.sin(((p * 2 - 0.42) % 1) * U.PI * 2 / 1.16)), up = U.abs(U.sin(ph - 0.5));
    A.set(a, { pl: 1, bob: (up * 0.05 + fly * 0.06) * k * (1 + z * 0.7), tilt: -0.08 * k - 0.17 * z, yaw: 0, flip: 0, side: 0, roll: (o.lean || 0) * (1 + z * 0.4), z: 0, hips: [0, s * 0.26 * k, U.sin(ph) * 0.07 * k], torso: [-0.2 * k - 0.04 - 0.2 * z, -s * (0.44 + z * 0.1) * k, -U.sin(ph) * 0.05 * k], head: [0.22 * k + 0.32 * z, s * 0.24 * k, 0], armL: [-s * 1.12 * k + 0.12, 0, -0.18 - 0.12 * k, 0.5 + (0.95 + s * -0.25) * k], armR: [G.lerp(s * (o.arm ?? 0.75) * k + 0.05, -0.75 + s * 0.2, z), 0, G.lerp(0.24 + 0.12 * k, 0.5, z), G.lerp(0.5 + 0.55 * k, 0.12, z)], wR: 0, wL: 0, d: o.d || [0.2 + z * 0.15, G.lerp(0.42 - s * 0.1, -0.12 + s * 0.05, z), G.lerp(0.85, 0.98, z)] }); return a;
  };
  A.stand = (a, t, o = {}) => { const b = U.sin(t * 2); return A.set(a, { pl: 1, bob: 0, tilt: 0, roll: 0, yaw: 0, flip: 0, side: 0, z: 0, hips: [0, -0.12, 0.03], torso: [-0.03 + b * 0.02, 0.1, -0.02], head: [0.02 - b * 0.015, 0.05 + U.sin(t * 0.6) * 0.25, 0], legL: [0.1, 0.25, -0.09, -0.16, 0.05], legR: [-0.06, -0.2, 0.1, -0.1, 0.1], armL: [0.02, 0, -0.2 - b * 0.02, 0.3], armR: [0.35, 0, 0.42, 0.95 + b * 0.03], wR: 0, wL: 0, d: [0.12, 1, 0.02], ...o }); };

  // ---- Swoosh behind a weapon ----
  A.trail = (color, max = 46) => {
    const pos = new Float32Array(max * 6), al = new Float32Array(max * 2), ge = new T.BufferGeometry(), idx = []; for (let i = 0; i < max - 1; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } ge.setAttribute("position", new T.BufferAttribute(pos, 3)); ge.setAttribute("al", new T.BufferAttribute(al, 1)); ge.setIndex(idx);
    const m = new T.Mesh(ge, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(color) } }, vertexShader: "attribute float al; varying float v; varying float e; void main(){ v=al; e=mod(float(gl_VertexID),2.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "uniform vec3 c; varying float v; varying float e; void main(){ float k=v*v, s=.72+.28*sin(e*34.+sin(e*13.)*3.); float edge=smoothstep(.8,.97,e)*smoothstep(1.,.985,e)*k; float body=e*e*s; gl_FragColor=vec4(c*(.12+1.25*body)+vec3(1.)*edge*1.5,k*(.08+.85*body+edge)); }" })); m.frustumCulled = false; m.renderOrder = 4;
    const pts = []; return { mesh: m, color: m.material.uniforms.c.value, add(a, b) { pts.unshift({ a: a.clone(), b: b.clone(), t: 1 }); if (pts.length > max) pts.pop(); }, clear() { pts.length = 0; }, update(dt, fade = 7) { for (const p of pts) p.t -= dt * fade; while (pts.length && pts[pts.length - 1].t <= 0) pts.pop(); for (let i = 0; i < max; i++) { const p = pts[U.min(i, pts.length - 1)], o = i * 6; if (!p) { al[i * 2] = al[i * 2 + 1] = 0; continue; } pos[o] = p.a.x; pos[o + 1] = p.a.y; pos[o + 2] = p.a.z; pos[o + 3] = p.b.x; pos[o + 4] = p.b.y; pos[o + 5] = p.b.z; al[i * 2] = al[i * 2 + 1] = i < pts.length ? U.max(0, p.t) : 0; } ge.attributes.position.needsUpdate = ge.attributes.al.needsUpdate = true; m.visible = pts.length > 1; } };
  };
  // ---- Cloth that hangs, streams and swings ----
  A.ribbon = (color, n = 8, len = 0.115, w = 0.075) => {
    const p = [...Array(n)].map(() => G.v3()), o = p.map((q) => q.clone()), pos = new Float32Array(n * 9), col = new Float32Array(n * 9), ge = new T.BufferGeometry(), idx = []; for (let i = 0; i < n - 1; i++) for (const j of [0, 1]) { const k = i * 3 + j; idx.push(k, k + 1, k + 3, k + 1, k + 4, k + 3); } { const c = new T.Color(color), d = c.clone().multiplyScalar(0.62), y = new T.Color(0xf4d28a); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) (i === n - 2 ? y : c.clone().lerp(d, i / n)).toArray(col, (i * 3 + j) * 3); } ge.setAttribute("position", new T.BufferAttribute(pos, 3)); ge.setAttribute("normal", new T.BufferAttribute(new Float32Array(n * 9), 3)); ge.setAttribute("color", new T.BufferAttribute(col, 3)); ge.setIndex(idx); const m = new T.Mesh(ge, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: T.DoubleSide })); m.frustumCulled = false; m.castShadow = true; let live = false;
    return { mesh: m, reset() { live = false; }, update(dt, at, right, back, wind, floor) { if (!live) { p.forEach((q, i) => { q.copy(at).addScaledVector(back, i * len * 0.4); q.y -= i * len * 0.8; o[i].copy(q); }); live = true; } const h = U.min(dt, 0.033); for (let i = 1; i < n; i++) { const q = p[i], vx = q.x - o[i].x, vy = q.y - o[i].y, vz = q.z - o[i].z; o[i].copy(q); q.x += vx * 0.93 + wind.x * h * h; q.y += vy * 0.93 - 11 * h * h; q.z += vz * 0.93 + wind.z * h * h; } p[0].copy(at); for (let k = 0; k < 5; k++) for (let i = 1; i < n; i++) { const d = t1.subVectors(p[i], p[i - 1]), l = d.length() || 1; if (i === 1) p[1].addScaledVector(d, (len - l) / l); else { p[i].addScaledVector(d, ((len - l) / l) * 0.5); p[i - 1].addScaledVector(d, (-(len - l) / l) * 0.5); } if (i < 4) { const b = t2.subVectors(p[i], at).dot(back); if (b < 0.03 * i) p[i].addScaledVector(back, 0.03 * i - b); } if (p[i].y < floor + 0.04) p[i].y = floor + 0.04; }
      // Three points across: the middle stands out, so the cloth has a crease, and it widens and forks toward the end
      for (let i = 0; i < n; i++) { const u = i / (n - 1), s = w * (0.62 + 0.55 * U.sin(U.min(1, u * 1.3) * 1.7)), k = i * 9, f = 0.02 * U.sin(u * 7 + p[i].x * 3 + p[i].z * 3) + 0.016, q = p[i], fork = i === n - 1 ? 0.045 : 0; pos[k] = q.x - right.x * s; pos[k + 1] = q.y; pos[k + 2] = q.z - right.z * s; pos[k + 3] = q.x + back.x * f; pos[k + 4] = q.y + fork; pos[k + 5] = q.z + back.z * f; pos[k + 6] = q.x + right.x * s; pos[k + 7] = q.y; pos[k + 8] = q.z + right.z * s; } ge.attributes.position.needsUpdate = true; ge.computeVertexNormals(); } };
  };
})();

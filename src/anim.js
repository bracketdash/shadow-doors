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
  // Drawn animation holds the pose before a blow, crosses to it in a frame or two, and holds again where it lands. When it lands doesn't change
  A.snap = (c, u) => { const h = c.hit?.[0] ?? c.wind; if (!h || c.even) return u; const a = U.max(0, U.min(c.swing?.[0] ?? h - 0.12, h - 0.1)), z = c.hit?.at(-1) ?? h; if (u > a && u < h) return a + (h - a) * ((u - a) / (h - a)) ** 1.9; if (u > z && u < z + 0.12) { const w = (u - z) / 0.12; return z + 0.12 * w * w; } return u; };

  // ---- Characters are banded light, a bright rim, and a dark outline ----
  // What moves by itself: hair that lags behind the head, a body smeared along its own path, and joints that keep their thickness when they bend
  A.loose = () => ({ hairAt: { value: new T.Vector4(0, 9, 0, 1) }, hair: { value: G.v3() }, smear: { value: G.v3() } });
  A.bend = (v) => v.replace("#include <common>", "#include <common>\n#ifdef USE_SKINNING\nuniform vec4 hairAt; uniform vec3 hair,smear; attribute float rad;\n#endif").replace("#include <skinning_vertex>", `#ifdef USE_SKINNING
    if(abs(skinIndex.x-2.)<.5&&surf.z>.28&&surf.z<.32) { vec3 out1=position-hairAt.xyz; float far=length(out1); vec3 lag=hair*smoothstep(hairAt.w*.95,hairAt.w*2.1,far); transformed+=lag-out1/max(far,.001)*min(0.,dot(lag,out1)/max(far,.001)); } // It slides over the head, never into it
    #endif
    #include <skinning_vertex>
    #ifdef USE_SKINNING
    float nl=length(objectNormal); transformed+=objectNormal/max(nl,.05)*clamp(1.-nl,0.,.8)*rad; float sm=dot(smear,smear); if(sm>.0001){ float back=max(0.,-dot(objectNormal/max(nl,.05),smear)/sqrt(sm)); float torn=.45+.55*fract(sin(floor(position.y*34.)*12.9+floor(position.x*21.)*78.2)*43.7); transformed-=smear*back*back*mix(.75,torn,smoothstep(.02,.08,sm)); } // Torn into strips only in a dodge or a fast blow: at a sprint it would break up the mark on his back
    #endif`);
  const ink = (u) => { const line = new T.MeshBasicMaterial({ color: 0x1a1028, side: T.BackSide }); line.onBeforeCompile = (s) => { if (u) Object.assign(s.uniforms, u); s.vertexShader = (u ? A.bend(s.vertexShader) : s.vertexShader).replace("#include <common>", "#include <common>\nattribute vec3 surf;").replace("#include <begin_vertex>", "vec3 transformed=position+normal*mix(.0045,.0022,step(.28,surf.z)*step(surf.z,.32))*(1.-step(.9,surf.z));"); }; line.customProgramCacheKey = () => (u ? "inkS" : "ink"); return line; }; A.ink = ink();
  A.skin = (rim = 0xbfd8ff, power = 0.35) => { const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G.steps }), u = (m.userData.u = { rim: { value: new T.Color(rim).multiplyScalar(power) }, flash: { value: 0 }, fade: { value: new T.Color(0xffffff) } }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 rim,fade; uniform float flash;").replace("#include <opaque_fragment>", "float rr=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.); outgoingLight+=rim*smoothstep(.25,.7,rr); outgoingLight=mix(outgoingLight,fade*1.05,flash);\n#include <opaque_fragment>"); }; return m; };

  // ---- A body. parts(add) fills in the look: add(joint, geometry, color, x, y, z, rx, ry, rz, sx, sy, sz) ----
  const DOWN = G.v3(0, -1, 0), UP = G.v3(0, 1, 0), t1 = G.v3(), t2 = G.v3(), t3 = G.v3(), t4 = G.v3(), q1 = new T.Quaternion(), e1 = new T.Euler(), t0m = new T.Matrix4();
  const made0 = {}, ease = (a, b, x) => { const t = U.min(1, U.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // Most corners are shared by six triangles. Keep each once: a villager is a fifth the size, and as much less work to draw
  const weld = (g) => {
    const l = Object.values(g.attributes), n = l[0].count, bits = l.map((a) => (a.array instanceof Uint8Array ? [new Uint32Array(a.array.buffer), 1] : [new Uint32Array(a.array.buffer), a.itemSize])), room = 1 << U.ceil(U.log2(n * 1.6)), table = new Int32Array(room).fill(-1), first = new Uint32Array(n), index = new Uint32Array(n); let m = 0;
    for (let i = 0; i < n; i++) {
      let h = 0x811c9dc5; const p = bits[0][0], q = bits[1][0]; for (let c = 0; c < 3; c++) h = U.imul((h ^ p[i * 3 + c] ^ (q[i * 3 + c] >>> 7)) >>> 0, 0x9e3779b1) ^ (h >>> 13);
      for (let k = (h ^ (h >>> 15)) & (room - 1); ; k = (k + 1) & (room - 1)) { const j = table[k]; if (j < 0) { table[k] = m; first[m] = i; index[i] = m++; break; } const o = first[j]; let same = true; for (const [b, w] of bits) { for (let c = 0; c < w; c++) if (b[i * w + c] !== b[o * w + c]) { same = false; break; } if (!same) break; } if (same) { index[i] = j; break; } }
    }
    for (const k in g.attributes) { const a = g.attributes[k], w = a.itemSize, s = a.array, d = new s.constructor(m * w); for (let i = 0; i < m; i++) for (let c = 0, o = first[i] * w; c < w; c++) d[i * w + c] = s[o + c]; g.setAttribute(k, new T.BufferAttribute(d, w)); } g.setIndex(new T.BufferAttribute(m < 65536 ? new Uint16Array(index) : index, 1)); return g;
  };
  // Every part in one shape, each point tied to one bone, or to two where they meet
  const body1 = (list, names, at, S) => {
    const all = names.filter((n) => list[n]).map((n) => [n, G.merge(list[n], "raw")]), total = all.reduce((s, [, q]) => s + q.attributes.position.count, 0), F = (k, Kind = Float32Array) => new Kind(total * k), pos = F(3), nor = F(3), col = F(3), surf = F(3), si = F(4, Uint8Array), sw = F(4), rad = F(1); let i = 0, head = 0.1;
    const id = Object.fromEntries(names.map((n, k) => [n, k])), four = !!S.armZ, K = S.chest / 0.37 || 1;
    for (const [n, q] of all) {
      const P = q.attributes.position.array, side = n.slice(-1), part = n.slice(0, -1), o = at[n]; for (const [to, k] of [[nor, "normal"], [col, "color"], [surf, "surf"]]) to.set(q.attributes[k].array, i * 3);
      for (let v = 0; v < P.length / 3; v++, i++) {
        const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], r = U.hypot(x, z); pos[i * 3] = x + o.x; pos[i * 3 + 1] = y + o.y; pos[i * 3 + 2] = z + o.z; let a = n, b = null, w = 0, thick = 0; if (n === "head" && y > S.neck * 0.3) head = U.max(head, U.min(r, S.neck * 0.32));
        if (part === "arm" || part === "fore") { const e = part === "arm" ? y + S.arm : y, B = S.arm * 0.27, f = ease(B, -B, e); a = "arm" + side; b = "fore" + side; w = f; thick = r; if (part === "arm" && y > -S.arm * 0.35) { b = "torso"; w = 0.5 * ease(-S.arm * 0.3, S.arm * 0.26, y); thick = 0; } }
        else if (part === "leg" || (part === "shin" && y > -S.shin * 0.6)) { const e = part === "leg" ? y + S.thigh : y, B = S.thigh * 0.24, f = ease(B, -B, e); a = "leg" + side; b = "shin" + side; w = f; thick = r; if (part === "leg" && y > -S.thigh * 0.3) { b = "hips"; w = 0.55 * ease(-S.thigh * 0.28, S.thigh * 0.15, y); thick = 0; } }
        else if (part === "shin") { b = "foot" + side; w = 0.6 * ease(-S.shin + 0.05, -S.shin - 0.02, y); } else if (part === "foot") { b = "shin" + side; w = 0.45 * ease(0.01, 0.06, y) * ease(0.1, 0.05, U.abs(z)); }
        else if (!four && (n === "torso" || n === "hips") && r < S.wide * 1.35 + 0.05) { const f = ease(-0.09 * K, 0.09 * K, n === "torso" ? y : y - 0.05); a = "hips"; b = "torso"; w = f; }
        si[i * 4] = id[a]; si[i * 4 + 1] = b ? id[b] : id[a]; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w; rad[i] = thick;
      }
    }
    const out = new T.BufferGeometry(), put = (k, l, n) => out.setAttribute(k, new T.BufferAttribute(l, n)); put("position", pos, 3); put("normal", nor, 3); put("color", col, 3); put("surf", surf, 3); put("skinIndex", si, 4); put("skinWeight", sw, 4); put("rad", rad, 1); out.userData.head = head; return G.light.slim(weld(out), true);
  };
  G.rig = (o) => {
    const S = { hip: 0.82, thigh: 0.38, shin: 0.4, chest: 0.4, wide: 0.23, arm: 0.27, neck: 0.52, stance: 0.1, scale: 1, line: true, ...o.size }, root = new T.Group(), body = new T.Group(), spin = new T.Group(), inner = new T.Group(); root.add(body); body.add(spin); spin.position.y = S.hip + 0.1; spin.add(inner); inner.position.y = -S.hip - 0.1; root.scale.setScalar(S.scale);
    const j = {}, J = (n, p, x, y, z) => { const q = (j[n] = new T.Group()); q.position.set(x, y, z); p.add(q); return q; };
    J("hips", inner, 0, S.hip, 0); J("torso", j.hips, 0, 0.05, 0); J("head", j.torso, 0, S.neck, S.headZ || 0); J("lids", j.head, 0, 0, 0);
    for (const [n, s] of [["L", -1], ["R", 1]]) { J("arm" + n, j.torso, S.wide * s, S.chest, S.armZ || 0); J("fore" + n, j["arm" + n], 0, -S.arm, 0); J("hand" + n, j["fore" + n], 0, -S.arm, 0); J("leg" + n, j.hips, S.stance * s, -0.02, 0); J("shin" + n, j["leg" + n], 0, -S.thigh, 0); J("foot" + n, j["shin" + n], 0, -S.shin, 0); }
    if (o.flaps) for (const n of ["skFL", "skFR", "skBL", "skBR"]) J(n, j.hips, 0, 0, 0);
    const made = o.key && (made0[o.key] ||= {}), merge = (n, l) => (made ? (made[n] ||= G.merge(l, true)) : G.merge(l, true)), list = {}, mat = A.skin(o.rim, o.rimPower, o.shade, o.solid), shine = {}; o.parts((n, ...p) => (list[n] ||= []).push(p), (n, ...p) => (shine[n] ||= []).push(p));
    const hang = (n, geo, m, cast) => { const q = new T.Mesh(geo, m); q.castShadow = cast; q.receiveShadow = cast; (j[n] || inner).add(q); return q; };
    let bent = null;
    // The whole body is one surface over a skeleton, so elbows, knees, shoulders and the waist bend instead of hinging
    { const names = ["hips", "torso", "head", ...Object.keys(j).filter((n) => !["hips", "torso", "head"].includes(n))], at = {}; for (const n of names) { const v = (at[n] = j[n].position.clone()); for (let q = j[n].parent; q !== inner; q = q.parent) v.add(q.position); }
      const geo = (made && made["="]) || body1(list, names, at, S); if (made) made["="] = geo; const u = mat.userData.u, bones = names.map((n) => j[n]), sk = new T.Skeleton(bones, names.map((n) => new T.Matrix4().makeTranslation(-at[n].x, -at[n].y, -at[n].z))), one = new T.Matrix4(); bent = sk;
      u.hairAt.value.set(at.head.x, at.head.y + S.neck * 0.3, at.head.z, list.head ? geo.userData.head : 1);
      for (const [m, cast] of S.line ? [[mat, true], [ink(u), false]] : [[mat, true]]) { const q = new T.SkinnedMesh(geo, m); q.castShadow = q.receiveShadow = cast; q.bind(sk, one); q.boundingSphere = new T.Sphere(G.v3(0, S.hip, 0), 2.6); root.add(q); } }
    const glowMat = new T.MeshBasicMaterial({ vertexColors: true }); glowMat.color.setScalar(o.bright || 1.6); for (const n in shine) hang(n, merge("*" + n, shine[n]), glowMat, false);
    if (o.shade) { mat.userData.u.tall.value = S.scale; j.head.scale.setScalar(o.headK || 1); }
    const R = { root, free: () => bent.dispose(), body, spin, inner, j, mat, glowMat, S, weapon: null, back: false, now: A.GUARD.slice(), from: A.GUARD.slice(), age: 9, fade: 0.1, sq: 0, sqv: 0, grip: [0.13, -0.24], ground: null, feet: [0, 0, 0, 0], reel: [0, 0, 0, 0], drag: G.v3() };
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
      // Knocked about: the whole spine gives, and the head snaps the other way first
      { const [x, z, vx, vz] = R.reel; if (x || z) { j.torso.rotation.x += x; j.torso.rotation.z += z; j.hips.rotation.x += x * 0.3; j.hips.rotation.z += z * 0.3; j.head.rotation.x -= x * 0.25 + vx * 0.035; j.head.rotation.z -= z * 0.25 + vz * 0.035; } }
      // On a slope or a step, each foot finds the ground, the hips sink to the lower one, and the higher knee bends
      { const f = R.feet, low = U.min(f[0], f[1], 0) * V("pl"); body.position.y += low; for (const [i, n] of [[0, "L"], [1, "R"]]) { const up = f[i] * V("pl") - low, l = AT["leg" + n], x = a[l], k = a[l + 3]; if (up > 0.004) { const L0 = U.hypot(S.thigh + S.shin * U.cos(k), S.shin * U.sin(k)), go = x + U.atan2(S.shin * U.sin(k), S.thigh + S.shin * U.cos(k)), L1 = G.clamp(L0 - up / U.max(0.5, U.cos(go)), (S.thigh + S.shin) * 0.35, L0), k1 = -U.acos(G.clamp((L1 * L1 - S.thigh ** 2 - S.shin ** 2) / (2 * S.thigh * S.shin), -1, 1)), x1 = go - U.atan2(S.shin * U.sin(k1), S.thigh + S.shin * U.cos(k1)); j["leg" + n].rotation.x = x1; j["shin" + n].rotation.x = k1; j["foot" + n].rotation.x = a[l + 4] + x + k - x1 - k1; } j["foot" + n].rotation.x += f[i + 2] * V("pl"); } }
      // The coat's panels are pushed by whichever leg is behind them
      if (o.flaps) for (const [n, s] of [["L", -1], ["R", 1]]) { const l = AT["leg" + n], x = U.min(a[l], 1.4), out = G.clamp(a[l + 2] * 0.75, -0.5, 0.5); j["skF" + n].rotation.set(U.max(x * 0.92, -0.06) + sway[0], 0, out + sway[1]); j["skB" + n].rotation.set(U.max(-1.5, U.min(x * 0.9, 0.08) - U.abs(a[l + 2]) * 0.1 + (S.tails || 0) * U.min(0, a[l + 3] + 0.5) + sway[0]), 0, out + sway[1]); }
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
    // Pushed that way, in world directions. Springs back and past, then settles
    R.jolt = (dx, dz, k) => { const y = root.rotation.y, f = -dx * U.sin(y) - dz * U.cos(y), s = dx * U.cos(y) - dz * U.sin(y), q = R.reel; q[2] = G.clamp(q[2] - f * k * 14, -14, 14); q[3] = G.clamp(q[3] - s * k * 14, -14, 14); };
    const lag = G.v3(), lagV = G.v3(); let hairOn = false;
    // Everything that follows on from the pose: reeling, feet, hair, and the smear of a fast move
    R.follow = (dt) => {
      const q = R.reel, h = U.min(dt, 0.033); for (const i of [0, 1]) if (q[i] || q[i + 2]) { q[i + 2] += (-q[i] * 260 - q[i + 2] * 15) * h; q[i] = G.clamp(q[i] + q[i + 2] * h, -0.75, 0.75); if (U.abs(q[i]) < 0.002 && U.abs(q[i + 2]) < 0.02) q[i] = q[i + 2] = 0; }
      const f = R.feet, on = R.ground && R.now[AT.pl] > 0.5; for (const [i, n] of [[0, "L"], [1, "R"]]) { let y = 0, tip = 0; if (on) { const foot = j["foot" + n]; foot.updateWorldMatrix(true, false); t1.setFromMatrixPosition(foot.matrixWorld); const g0 = R.ground(t1.x, t1.z), d = (g0 - root.position.y) / S.scale; if (U.abs(d) < 0.42) { y = d; const l = 0.16 * S.scale, s = U.sin(root.rotation.y), c = U.cos(root.rotation.y), g1 = R.ground(t1.x - s * l, t1.z - c * l); if (U.abs(g1 - g0) < l) tip = U.atan2(g1 - g0, l); } } const k = 1 - U.exp(-20 * dt); f[i] += (y - f[i]) * k; f[i + 2] += (tip - f[i + 2]) * k; if (U.abs(f[i]) < 0.001) f[i] = 0; }
      const u = mat.userData.u; if (!u.hair) return; const hd = j.head; hd.updateWorldMatrix(true, false); t1.setFromMatrixPosition(hd.matrixWorld); if (!hairOn || !(lag.distanceToSquared(t1) < 4)) { lag.copy(t1); lagV.set(0, 0, 0); hairOn = true; } for (let i = 0; i < 2; i++) { const w = h / 2; lagV.x += ((t1.x - lag.x) * 420 - lagV.x * 17) * w; lagV.y += ((t1.y - lag.y) * 420 - lagV.y * 17) * w; lagV.z += ((t1.z - lag.z) * 420 - lagV.z * 17) * w; lag.addScaledVector(lagV, w); }
      t2.subVectors(lag, t1).multiplyScalar(0.55 / S.scale).clampLength(0, 0.13); q1.setFromRotationMatrix(t0m.extractRotation(hd.matrixWorld)).invert(); u.hair.value.copy(t2.applyQuaternion(q1));
      t2.copy(R.drag).multiplyScalar(1 / S.scale).applyAxisAngle(UP, -root.rotation.y); u.smear.value.lerp(t2, 1 - U.exp(-30 * dt)); if (!(u.smear.value.lengthSq() >= 0.0002)) u.smear.value.set(0, 0, 0);
    };
    R.show = (target, dt) => { R.age += dt; const w = R.fade > 0 ? G.clamp(R.age / R.fade) : 1, k = w * w * (3 - 2 * w); for (let i = 0; i < N; i++) R.now[i] = R.from[i] + (target[i] - R.from[i]) * k; R.apply(R.now); if (list.lids) { R.blink = (R.blink ?? 2) - dt; if (R.blink < 0) R.blink = G.rand(1.6, 4.5); j.lids.scale.setScalar(R.blink < 0.11 ? 1 : 0.001); } // Squash and stretch, on a spring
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
  // A line of points that falls, swings and keeps its length. calm: how soon it settles, off: how far it keeps from the back it hangs on
  const chain = (n, len, calm = 0.93, off = 0.03) => { const p = [...Array(n)].map(() => G.v3()), o = p.map((q) => q.clone()); let live = false; return { p, reset() { live = false; }, hang(dt, at, back, wind, floor) { if (!live) { p.forEach((q, i) => { q.copy(at).addScaledVector(back, i * len * 0.4); q.y -= i * len * 0.8; o[i].copy(q); }); live = true; } /* Going very fast, it's carried along, or it would stretch out like a rope */ { t1.subVectors(at, p[0]); const l = t1.length(); if (l > 0.3) { t1.multiplyScalar(1 - 0.3 / l); for (let i = 0; i < n; i++) { p[i].add(t1); o[i].add(t1); } } } const h = U.min(dt, 0.033); for (let i = 1; i < n; i++) { const q = p[i], vx = q.x - o[i].x, vy = q.y - o[i].y, vz = q.z - o[i].z; o[i].copy(q); q.x += vx * calm + wind.x * h * h; q.y += vy * calm - 11 * h * h; q.z += vz * calm + wind.z * h * h; } p[0].copy(at); for (let k = 0; k < 5; k++) for (let i = 1; i < n; i++) { const d = t1.subVectors(p[i], p[i - 1]), l = d.length() || 1; if (i === 1) p[1].addScaledVector(d, (len - l) / l); else { p[i].addScaledVector(d, ((len - l) / l) * 0.5); p[i - 1].addScaledVector(d, (-(len - l) / l) * 0.5); } if (i < 4) { const b = t2.subVectors(p[i], at).dot(back); if (b < off * i) p[i].addScaledVector(back, off * i - b); } if (p[i].y < floor + 0.04) p[i].y = floor + 0.04; } } }; };
  A.ribbon = (color, n = 8, len = 0.115, w = 0.075) => {
    const { p, hang, reset } = chain(n, len), pos = new Float32Array(n * 9), col = new Float32Array(n * 9), ge = new T.BufferGeometry(), idx = []; for (let i = 0; i < n - 1; i++) for (const j of [0, 1]) { const k = i * 3 + j; idx.push(k, k + 1, k + 3, k + 1, k + 4, k + 3); } { const c = new T.Color(color), d = c.clone().multiplyScalar(0.62), y = new T.Color(0xf4d28a); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) (i === n - 2 ? y : c.clone().lerp(d, i / n)).toArray(col, (i * 3 + j) * 3); } ge.setAttribute("position", new T.BufferAttribute(pos, 3)); ge.setAttribute("normal", new T.BufferAttribute(new Float32Array(n * 9), 3)); ge.setAttribute("color", new T.BufferAttribute(col, 3)); ge.setIndex(idx); const m = new T.Mesh(ge, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: T.DoubleSide })); m.frustumCulled = false; m.castShadow = true;
    return { mesh: m, reset, update(dt, at, right, back, wind, floor) { hang(dt, at, back, wind, floor);
      // Three points across: the middle stands out, so the cloth has a crease, and it widens and forks toward the end
      for (let i = 0; i < n; i++) { const u = i / (n - 1), s = w * (0.62 + 0.55 * U.sin(U.min(1, u * 1.3) * 1.7)), k = i * 9, f = 0.02 * U.sin(u * 7 + p[i].x * 3 + p[i].z * 3) + 0.016, q = p[i], fork = i === n - 1 ? 0.045 : 0; pos[k] = q.x - right.x * s; pos[k + 1] = q.y; pos[k + 2] = q.z - right.z * s; pos[k + 3] = q.x + back.x * f; pos[k + 4] = q.y + fork; pos[k + 5] = q.z + back.z * f; pos[k + 6] = q.x + right.x * s; pos[k + 7] = q.y; pos[k + 8] = q.z + right.z * s; } ge.attributes.position.needsUpdate = true; ge.computeVertexNormals(); } };
  };
  // The same with a thickness and an outline: hair tied back, or the end of a sash. w(u), t(u): how wide and how thick it is along its length, tint(u): its color. twist turns it as it goes
  A.strand = (mat, { n = 8, len = 0.07, w, t, tint, kind, twist = 0, calm, off }) => {
    const { p, hang, reset } = chain(n, len, calm, off), M = 6, V = n * M + 2, pos = new Float32Array(V * 3), col = new Float32Array(V * 3), surf = new Float32Array(V * 3), idx = [], ge = new T.BufferGeometry(), s = G.surf(0, kind).s, side = G.v3(), nor = G.v3(), dir = G.v3(), c = new T.Color();
    for (let i = 0; i < V; i++) { c.set(tint(i < n * M ? U.floor(i / M) / (n - 1) : i - n * M)).toArray(col, i * 3); s.forEach((q, k) => (surf[i * 3 + k] = q)); } for (let j = 0; j < M; j++) { const k = (j + 1) % M; idx.push(n * M, j, k, n * M + 1, (n - 1) * M + k, (n - 1) * M + j); for (let i = 0; i < n - 1; i++) { const a = i * M + j, b = i * M + k; idx.push(a, a + M, b, b, a + M, b + M); } }
    for (const [k, l] of [["position", pos], ["normal", new Float32Array(V * 3)], ["color", col], ["surf", surf]]) ge.setAttribute(k, new T.BufferAttribute(l, 3)); ge.setIndex(idx); const mesh = new T.Mesh(ge, mat); mesh.frustumCulled = false; mesh.castShadow = true; const line = new T.Mesh(ge, A.ink); line.frustumCulled = false; mesh.add(line);
    return { mesh, p, reset, update(dt, at, right, back, wind, floor) { hang(dt, at, back, wind, floor); for (let i = 0; i < n; i++) { const u = i / (n - 1), a = w(u), b = t(u); dir.subVectors(p[U.min(n - 1, i + 1)], p[U.max(0, i - 1)]).normalize(); side.copy(right).addScaledVector(dir, -dir.dot(right)); if (side.lengthSq() < 1e-4) side.copy(back).addScaledVector(dir, -dir.dot(back)); side.normalize(); if (twist) side.applyAxisAngle(dir, twist * u); nor.crossVectors(side, dir); for (let j = 0; j < M; j++) { const q = (j / M) * U.PI * 2, x = U.cos(q) * a, y = U.sin(q) * b, k = (i * M + j) * 3; pos[k] = p[i].x + side.x * x + nor.x * y; pos[k + 1] = p[i].y + side.y * x + nor.y * y; pos[k + 2] = p[i].z + side.z * x + nor.z * y; } } p[0].toArray(pos, n * M * 3); p[n - 1].toArray(pos, n * M * 3 + 3); ge.attributes.position.needsUpdate = true; ge.computeVertexNormals(); } };
  };
})();

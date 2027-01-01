// Old stonework: walls of worn blocks, fluted columns that have slipped and snapped, rubble, ivy, and the stone they're all cut from.
// Everything stays inside the plain box you bump into, so what you see is what you stand on.
"use strict";
(() => {
  const T = THREE, U = Math, RU = (G.ruin = {}), cache = {};

  // ---- The stone ----
  const NOISE = "\nfloat rh(vec3 p){ p=fract(p*.3183099+vec3(.71,.113,.419)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }\nfloat rn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(rh(i),rh(i+vec3(1,0,0)),f.x),mix(rh(i+vec3(0,1,0)),rh(i+vec3(1,1,0)),f.x),f.y),mix(mix(rh(i+vec3(0,0,1)),rh(i+vec3(1,0,1)),f.x),mix(rh(i+vec3(0,1,1)),rh(i+vec3(1,1,1)),f.x),f.y),f.z); }\n";
  // o: color, line (joints), vertex (colors from the blocks), pave: "" for blocks that have real joints, "floor" for flagstones, "brick" for courses drawn on. moss: 0 to 1
  // home: where a moving piece was when it was made. Its cracks and moss are worked out there, so they travel with it
  RU.stone = (o, home) => {
    const key = JSON.stringify(o); if (cache[key] && !home) return cache[key];
    const m = new T.MeshLambertMaterial({ color: o.color ?? 0xffffff, vertexColors: !!o.vertex }), moss = o.moss ?? 0.8; m.userData.stone = o; if (!home) cache[key] = m;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { ln: { value: new T.Color(o.line ?? 0x4a443f) }, green: { value: new T.Color(o.green ?? 0x5f7a35) }, mossy: { value: moss }, feet: G.air.feet, uWho: G.air.who }, home && { home: { value: home } });
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 wp; varying vec3 wn;${home ? " uniform mat4 home;" : "\n#define home modelMatrix"}`).replace("#include <begin_vertex>", "#include <begin_vertex>\nwp=(home*vec4(position,1.)).xyz; wn=normalize(mat3(home)*normal);");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 wp; varying vec3 wn; uniform vec3 ln,green,uWho; uniform float mossy,feet; float bump=0.;" + NOISE)
      .replace("#include <color_fragment>", `#include <color_fragment>${home ? "" : `
        // What stands between the camera and Rowan thins out, like the trees do. Never the ground he's on
        if(uWho.z<-.1&&vViewPosition.z<-uWho.z-1.&&(wn.y<.6||wp.y>feet+1.2)){ vec2 q=-vViewPosition.xy*(uWho.z/-vViewPosition.z); float k=smoothstep(.7,1.8,length((q-uWho.xy)*vec2(1.,.72))); if(fract(52.9829189*fract(dot(gl_FragCoord.xy+3.,vec2(.06711056,.00583715))))>k*.88+.12) discard; }`}
        float dist=length(vViewPosition), near=clamp(1.3-dist*.035,0.,1.); vec3 an=abs(wn); float big=rn(wp*.55), mid=rn(wp*2.6), fine=near>0.?rn(wp*11.):.5, grit=near>0.?rn(wp*34.):.5;
        diffuseColor.rgb*=.72+.34*big+.2*mid+.16*(fine-.5)*near;
        ${o.pave ? `{ vec2 q=${o.pave === "floor" ? "an.y>.5?wp.xz*vec2(.62,.62):" : ""}(an.x>.5?wp.zy:an.y>.5?wp.xz:wp.xy)*vec2(.75,1.45); float row=floor(q.y); q.x+=fract(row*.37)*1.7+rh(vec3(row,3.,1.))*.4; vec2 id=vec2(floor(q.x),row), c=abs(fract(q)-.5); float wob=(mid-.5)*.05+(fine-.5)*.03*near, w=max(c.x-.5+.03,c.y-.5+.045)+wob*.6, wide=fwidth(q.y)*1.2, e=smoothstep(-.012-wide,.012+wide,w); float tone=rh(vec3(id,7.)); diffuseColor.rgb*=.86+.26*tone; diffuseColor.rgb=mix(diffuseColor.rgb,ln*.8,e*.8); bump-=e*.05*near+tone*.0; bump+=(tone-.5)*.02; }` : ""}
        // Rain leaves dark streaks down the sides, and cracks run through some of it
        float side=1.-smoothstep(.3,.7,an.y); float streak=smoothstep(.55,.85,rn(vec3(wp.x*3.4,wp.y*.35,wp.z*3.4))); diffuseColor.rgb*=1.-.26*streak*side;
        float cr=abs(rn(wp*1.7+vec3(rn(wp*4.)*.5))-.5), patchy=smoothstep(.52,.66,rn(wp*.8+9.)); float crack=(1.-smoothstep(.0,.02+dist*.0012,cr))*patchy*near; diffuseColor.rgb*=1.-.45*crack;
        // Moss likes the tops, the cracks and the foot of things
        float grow=mossy*smoothstep(.62,.9,wn.y*.42+big*.5+mid*.22+fine*.1*near-.12*side+crack*.12); diffuseColor.rgb=mix(diffuseColor.rgb,green*(.7+.55*fine),clamp(grow,0.,.9));
        float lichen=smoothstep(.71,.76,rn(wp*3.1+40.))*(1.-grow)*.4; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.2,1.02)+.03,lichen);
        diffuseColor.rgb*=1.+(grit-.5)*.16*near; bump+=((fine-.5)*.02-crack*.006+grow*fine*.016)*near+(mid-.5)*.03;`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        { vec3 qx=dFdx(-vViewPosition), qy=dFdy(-vViewPosition), r1=cross(qy,normal), r2=cross(normal,qx); float dt=dot(qx,r1); vec3 gr=sign(dt)*(dFdx(bump)*r1+dFdy(bump)*r2); normal=normalize(abs(dt)*normal-gr*.8); }`)
      .replace("#include <lights_fragment_begin>", "#include <lights_fragment_begin>");
    }; m.customProgramCacheKey = () => `stone${o.pave || ""}${!!o.vertex}${!!home}`; return m;
  };
  // Watches a room's stonework, and gives any piece that starts to move a stone of its own. Call the result every frame
  RU.movers = (scene) => {
    let list = null, n = 0; const apart = (a, b) => { for (let i = 0; i < 16; i++) if (U.abs(a[i] - b[i]) > 1e-4) return true; };
    return () => {
      if (!list) { list = []; scene.updateMatrixWorld(true); scene.traverse((m) => { if (m.isMesh && m.material.userData?.stone) list.push([m, m.matrixWorld.clone()]); }); return; }
      // Many start from the same spot, so shift the pattern to keep them from all looking alike
      list = list.filter(([m, home]) => { if (!apart(m.matrixWorld.elements, home.elements)) return true; if (U.hypot(home.elements[12], home.elements[14]) < 6) { n++; home.elements[12] += n * 5.3; home.elements[14] += n * 3.7; } m.material = RU.stone(m.material.userData.stone, home); });
    };
  };

  // ---- Making things out of blocks. A pile gathers triangles, then becomes one mesh ----
  // Colors and directions are kept small from the start (see light.js). white: for stone that's tinted later, which can be a little brighter than white
  RU.pile = (seed = 1, white) => {
    let pos = new Float32Array(9216), nor = new Int8Array(12288), col = new (white ? Float32Array : Uint16Array)(12288), used = 0, at4 = 0; const r = G.rng(seed), c0 = new T.Color(), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = G.v3(), A = G.v3(), B = G.v3(), N = G.v3();
    const L = { r, get size() { return used / 9; } };
    const face = (pts, cr, cg, cb) => { A.subVectors(pts[1], pts[0]); B.subVectors(pts[2], pts[0]); N.crossVectors(A, B).normalize(); if (used + pts.length * 9 > pos.length) { const more = (a) => { const b = new a.constructor(a.length * 2); b.set(a); return b; }; pos = more(pos); nor = more(nor); col = more(col); } const nx = U.round(N.x * 127), ny = U.round(N.y * 127), nz = U.round(N.z * 127); if (!white) { cr = U.min(1, cr) * 65535; cg = U.min(1, cg) * 65535; cb = U.min(1, cb) * 65535; }
      for (let i = 1; i < pts.length - 1; i++) for (let k = 0; k < 3; k++) { const p = pts[k ? i + k - 1 : 0]; pos[used] = p.x; pos[used + 1] = p.y; pos[used + 2] = p.z; used += 3; nor[at4] = nx; nor[at4 + 1] = ny; nor[at4 + 2] = nz; col[at4] = cr; col[at4 + 1] = cg; col[at4 + 2] = cb; at4 += 4; } };
    // One block with its edges knocked off. rough: how far the corners have worn. bend: how far off the middle of the circle is, for paving in a ring
    L.block = (x, y, z, w, h, d, color, o = {}) => {
      const { ry = 0, rx = 0, rz = 0, c = 0.045, rough = 0.03, tint = 0.16, bend } = o, k = 1 + (r() - 0.5) * 2 * tint, C = c0.set(color), cr = C.r * k, cg = C.g * k * (1 + (r() - 0.5) * 0.04), cb = C.b * k * (1 + (r() - 0.5) * 0.06); m.compose(G.v3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), G.v3(1, 1, 1));
      const P = []; for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const chip = r() < 0.12 ? U.min(w, h, d) * (0.16 + r() * 0.2) : 0, X = w / 2 - r() * rough, Y = h / 2 - r() * rough * 0.6, Z = d / 2 - r() * rough, b = U.min(c + chip, w * 0.4, h * 0.4, d * 0.4), at = (a, bb, cc) => G.v3(sx * a * (bend ? 1 + (sz * cc) / bend : 1), sy * bb, sz * cc).applyMatrix4(m); P.push([at(X, Y - b, Z - b), at(X - b, Y, Z - b), at(X - b, Y - b, Z)]); }
      const I = (a, b, cc) => a * 4 + b * 2 + cc, F = (l) => face(l, cr, cg, cb);
      for (const s of [0, 1]) { const w1 = (l) => F(s ? l : l.reverse()); w1([P[I(s, 0, 0)][0], P[I(s, 1, 0)][0], P[I(s, 1, 1)][0], P[I(s, 0, 1)][0]]); w1([P[I(0, s, 0)][1], P[I(0, s, 1)][1], P[I(1, s, 1)][1], P[I(1, s, 0)][1]]); w1([P[I(0, 0, s)][2], P[I(1, 0, s)][2], P[I(1, 1, s)][2], P[I(0, 1, s)][2]]); }
      for (const a of [0, 1]) for (const b of [0, 1]) { const f = (a ^ b) === 1, w1 = (l) => F(f ? l : l.reverse()); w1([P[I(a, b, 0)][0], P[I(a, b, 1)][0], P[I(a, b, 1)][1], P[I(a, b, 0)][1]]); w1([P[I(a, 0, b)][2], P[I(a, 1, b)][2], P[I(a, 1, b)][0], P[I(a, 0, b)][0]]); w1([P[I(0, a, b)][1], P[I(1, a, b)][1], P[I(1, a, b)][2], P[I(0, a, b)][2]]); }
      for (const a of [0, 1]) for (const b of [0, 1]) for (const d1 of [0, 1]) { const t = P[I(a, b, d1)]; F((a + b + d1) % 2 ? [t[0], t[1], t[2]] : [t[2], t[1], t[0]]); }
    };
    // A box of blocks. [x, z] is the middle, y the bottom. cap: a course of flat slabs along the top
    L.wall = (x, y, z, w, h, d, color, o = {}) => {
      const { cap, holes = 0.05, bh = U.max(0.52, h / 9), bw = U.max(1.05, bh * 1.75), big = U.max(w, d) } = o, top = cap ? 0.3 : 0, H = h - top, rows = U.max(1, U.round(H / bh)), rh = H / rows, thin = U.min(w, d) <= 1.7, long = w >= d, dark = c0.set(color).multiplyScalar(0.42).getHex();
      if (rows * big > 0.1) { L.block(x, y + h / 2 - 0.03, z, U.max(0.1, w - 0.26), h - 0.1, U.max(0.1, d - 0.26), dark, { c: 0.02, rough: 0, tint: 0 }); }
      const run = (len, put, j) => { const n = U.max(1, U.round(len / bw)), cuts = [0]; for (let i = 1; i < n; i++) cuts.push((len * (i + ((j % 2) * 0.5 - 0.25) + (r() - 0.5) * 0.3)) / n); cuts.push(len); for (let i = 0; i < n; i++) put((cuts[i] + cuts[i + 1]) / 2 - len / 2, cuts[i + 1] - cuts[i], i === 0 || i === n - 1); };
      for (let j = 0; j < rows; j++) { const cy = y + (j + 0.5) * rh, lift = j === rows - 1 && !cap;
        const lay = (len, thick, place) => run(len, (s, l, end) => { if (!end && !lift && j && r() < holes) return; const back = lift ? 0 : r() * 0.05; place(s, l - 0.022, back, thick, cy); }, j);
        if (thin) lay(long ? w : d, long ? d : w, (s, l, back, t, py) => { const k = t - back * 1.6; long ? L.block(x + s, py, z + (r() - 0.5) * back * 0.6, l, rh - 0.022, k, color) : L.block(x + (r() - 0.5) * back * 0.6, py, z + s, k, rh - 0.022, l, color); });
        else { for (const s of [-1, 1]) { lay(w, 0.4, (a, l, back, t, py) => L.block(x + a, py, z + s * (d / 2 - t / 2 - back), l, rh - 0.022, t, color)); lay(d - 0.7, 0.4, (a, l, back, t, py) => L.block(x + s * (w / 2 - t / 2 - back), py, z + a, t, rh - 0.022, l, color)); } if (lift) L.block(x, y + h - 0.17, z, w - 0.6, 0.32, d - 0.6, color, { tint: 0.05 }); }
      }
      if (cap) { const over = 0.09, len = (long ? w : d) + over * 2, wide = (long ? d : w) + over * 2; run(len, (s, l) => { long ? L.block(x + s, y + h - 0.15, z, l - 0.02, 0.3, wide - r() * 0.05, cap, { rough: 0.02 }) : L.block(x, y + h - 0.15, z + s, wide - r() * 0.05, 0.3, l - 0.02, cap, { rough: 0.02 }); }, 0); }
    };
    // A fluted column of drums, each one a little out of line. snapped: the top's broken off at a slant
    L.column = (x, y, z, h, rad, color, o = {}) => {
      const { snapped, base = color, cap = !snapped, seg = 22 } = o, b0 = 0.3, hc = cap ? 0.42 : 0; L.block(x, y + 0.11, z, rad * 2.75, 0.22, rad * 2.75, base, { rough: 0.02 }); const H = h - b0 - hc, n = U.max(1, U.round(H / 0.95)), dh = H / n; drum(x, y + 0.2, z, 0.14, rad * 1.24, rad * 1.18, base, 0, 0, 0.03);
      for (let i = 0; i < n; i++) { const t = i / n, last = i === n - 1; drum(x + (r() - 0.5) * 0.045, y + b0 + i * dh, z + (r() - 0.5) * 0.045, dh - 0.012, G.lerp(rad, rad * 0.88, t), G.lerp(rad, rad * 0.88, t + 1 / n), color, r() * 0.25, 0.075, 0.03, last && snapped ? U.min(0.34, dh * 0.4) : 0); }
      if (cap) { drum(x, y + h - 0.42, z, 0.18, rad * 0.86, rad * 1.22, base, 0, 0, 0.02); L.block(x, y + h - 0.12, z, rad * 2.55, 0.24, rad * 2.55, base, { rough: 0.025, ry: (r() - 0.5) * 0.08 }); }
      function drum(cx, y0, cz, len, r0, r1, colr, turn, flute, bev, slant = 0) { const k = 1 + (r() - 0.5) * 0.2, C = c0.set(colr), cr = C.r * k, cg = C.g * k, cb = C.b * k, phi = r() * 6, chip = r() < 0.45 ? r() * 6.28 : -1, R = [], ys = [0, bev, len - bev, len]; for (let i = 0; i < 4; i++) { const ring = [], rr = G.lerp(r0, r1, i / 3) - (i === 0 || i === 3 ? bev * 0.8 : 0); for (let j = 0; j < seg; j++) { const a = turn + (j / seg) * U.PI * 2, bite = chip >= 0 && i > 1 && U.cos(a - chip) > 0.8 ? 0.1 : 0, q = rr * (1 - (j % 2) * flute - bite), low = slant && i > 1 ? slant * (0.5 + 0.5 * U.cos(a - phi)) + r() * 0.07 * (slant > 0 ? 1 : 0) : 0; ring.push(G.v3(cx + U.cos(a) * q, y0 + ys[i] - low - bite * 0.6, cz + U.sin(a) * q)); } R.push(ring); } for (let i = 0; i < 3; i++) for (let j = 0; j < seg; j++) { const a = (j + 1) % seg; face([R[i][j], R[i + 1][j], R[i + 1][a], R[i][a]], cr, cg, cb); } const top = G.v3(cx, y0 + len - slant * 0.55, cz); for (let j = 0; j < seg; j++) face([R[3][j], top, R[3][(j + 1) % seg]], cr * 1.05, cg * 1.05, cb * 1.05); }
    };
    // Fallen pieces. floorAt gives the ground under each
    L.rubble = (x, z, R, n, color, floorAt, o = {}) => { for (let i = 0; i < n; i++) { const a = r() * 6.28, q = R * U.sqrt(r()), px = x + U.cos(a) * q, pz = z + U.sin(a) * q, s = (0.16 + r() * r() * 0.42) * (o.size || 1); L.block(px, floorAt(px, pz) + s * 0.24, pz, s * (1 + r() * 0.8), s * 0.75, s * (0.8 + r() * 0.5), color, { ry: r() * 6, rx: (r() - 0.5) * 0.6, rz: (r() - 0.5) * 0.6, c: 0.06, rough: 0.06, tint: 0.24 }); } };
    // Voussoirs round an opening: [x, y, z] is its middle, a and b how wide and high it is
    L.arch = (x, y, z, a, b, thick, d, color, n = 22, k = 1) => { for (let i = 0; i < n; i++) { if (i % 7 === 5) continue; const t = ((i + 0.5) / n) * U.PI * 2 + U.PI / 2, step = (U.PI * 2) / n, len = U.hypot(a * U.sin(t), b * U.cos(t)) * step; L.block(x + U.cos(t) * (a + thick / 2), y + U.sin(t) * (b + thick / 2), z, thick * (0.92 + r() * 0.16), len * 1.02, d * (0.9 + r() * 0.2), color, { rz: U.atan2(U.sin(t) * a, U.cos(t) * b), c: 0.04 * k, rough: 0.03 * k }); } };
    // The pile is used up by this. Kept, these lists were a quarter of all the memory the game took
    L.geometry = () => { const out = new T.BufferGeometry(), put = (k, l) => out.setAttribute(k, new T.InterleavedBufferAttribute(new T.InterleavedBuffer(l.slice(0, at4), 4), 3, 0, !(l instanceof Float32Array))); out.setAttribute("position", new T.BufferAttribute(pos.slice(0, used), 3)); put("normal", nor); put("color", col); used = at4 = 0; pos = new Float32Array(36); nor = new Int8Array(48); col = new col.constructor(48); return out; };
    return L;
  };

  // Ready-made: a box or a column as its own geometry, a few versions of each size
  const made = {}, keep = (k, f) => (made[k] ||= f()); let turn = 0;
  RU.boxGeo = (w, h, d) => { const v = turn++ % 3; return keep(`b${w.toFixed(2)},${h.toFixed(2)},${d.toFixed(2)},${v}`, () => { const L = RU.pile(v * 97 + U.round(w * 31 + h * 17 + d * 7) + 3, true); L.wall(0, 0, 0, w, h, d, 0xffffff); return L.geometry(); }); };
  RU.columnGeo = (h, rad = 0.42) => { const v = turn++ % 3; return keep(`c${h.toFixed(2)},${rad},${v}`, () => { const L = RU.pile(v * 53 + U.round(h * 29) + 5, true); L.column(0, 0, 0, h, rad, 0xffffff, { base: 0xe6e0da }); return L.geometry(); }); };

  // The rough underside of an island: wide at the top, broken into ledges, down to a few points. One unit each way
  RU.crag = () => { const v = turn++ % 4; return keep(`k${v}`, () => {
    const r = G.rng(v * 71 + 9), n = 20, m = 8, P = [], pos = [], nor = [], col = [], lean = [(r() - 0.5) * 0.24, (r() - 0.5) * 0.24], a0 = r() * 6; for (let i = 0; i <= m; i++) { const t = i / m, ring = []; for (let j = 0; j < n; j++) { const a = (j / n) * 6.2832, c = U.cos(a), s = U.sin(a), sq = 1 / U.pow(U.pow(U.abs(c), 5) + U.pow(U.abs(s), 5), 0.2), lobe = 0.5 + 0.5 * U.cos(a * 3 + a0), k = (0.505 * (1 - t) ** (0.62 + 0.3 * lobe) + 0.012) * (i ? 0.82 + r() * 0.3 : 1); ring.push(G.v3(c * G.lerp(sq, 1, t) * k + lean[0] * t, 0.5 - t * (0.72 + 0.28 * lobe) - (i && i < m ? (r() - 0.5) * 0.07 : 0), s * G.lerp(sq, 1, t) * k + lean[1] * t)); } P.push(ring); }
    const A = G.v3(), B = G.v3(), N = G.v3(); const tri = (p, q, w, t) => { N.crossVectors(A.subVectors(q, p), B.subVectors(w, p)).normalize(); const k = (1 - t * 0.55) * (0.8 + r() * 0.35); for (const o of [p, q, w]) { pos.push(o.x, o.y, o.z); nor.push(N.x, N.y, N.z); col.push(k, k, k); } }; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; tri(P[i][j], P[i][k], P[i + 1][j], i / m); tri(P[i][k], P[i + 1][k], P[i + 1][j], i / m); }
    const out = new T.BufferGeometry(); out.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); out.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); out.setAttribute("color", new T.Float32BufferAttribute(col, 3)); return out; }); };

  // ---- Ivy: strands of small leaves hanging down a face. at: a point on it, out: the way it faces ----
  const leafMat = new T.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side: T.DoubleSide });
  RU.ivy = (list, parent, seed = 3) => {
    const r = G.rng(seed), pos = [], col = [], nor = [], c = new T.Color(), quad = (p, o, s, k) => { const side = G.v3(-o.z, 0, o.x), up = G.v3(0, 1, 0).multiplyScalar(s).addScaledVector(side, (r() - 0.5) * s), w = side.multiplyScalar(s * 0.55), tilt = o.clone().multiplyScalar(s * 0.45); c.setHSL(0.24 + r() * 0.06, 0.42, 0.17 + r() * 0.13 + k * 0.05); for (const [a, b, q] of [[0, 1, 0], [-1, 0.1, 1], [1, 0.1, 1], [-1, 0.1, 1], [0, -1, 0.7], [1, 0.1, 1]]) { pos.push(p.x + w.x * a + up.x * b + tilt.x * q, p.y + w.y * a + up.y * b, p.z + w.z * a + up.z * b + tilt.z * q); nor.push(o.x, 0.6, o.z); col.push(c.r, c.g, c.b); } };
    for (const { at, out, wide, long } of list) { const side = G.v3(-out.z, 0, out.x), n = U.max(3, U.round(wide * 5)); for (let i = 0; i < n; i++) { let s = (r() - 0.5) * wide; const len = long * (0.3 + r() * 0.7) * (1 - U.abs(s / wide) * 0.8); for (let y = -0.1; y < len; y += 0.13) { s += (r() - 0.5) * 0.09; quad(at.clone().addScaledVector(side, s).addScaledVector(out, 0.05 + r() * 0.05).setY(at.y - y), out, 0.11 + r() * 0.08 * (1 - y / len), 1 - y / len); } } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); const m = new T.Mesh(g, leafMat); m.receiveShadow = true; m.castShadow = false; parent.add(m); return m;
  };
  // Outdoor stone takes its color from the blocks
  RU.out = () => RU.stone({ vertex: true });
  RU.mesh = (L, parent, x = 0, y = 0, z = 0) => { const m = new T.Mesh(L.geometry(), RU.out()); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; m.name = "stone"; parent.add(m); return m; };
})();

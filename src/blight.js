// Doors nobody has found yet. A quiet door throws no light in the sky: the land around it goes dark under its own cloud, shades turn up there, and the staff pulls toward it until Rowan finds the door.
// G.DOORS says which doors open when, and which are loud (seen from anywhere) or quiet.
"use strict";
(() => {
  const P = G.player, F = G.fx, W = G.world, T = THREE, U = Math, X = (G.blight = { beat: 0, near: 0, on: null });
  const R = (X.R = 185), FIND = 36; // How wide a dark place is, and how close you have to come to find its door
  // The middle of a dark place is never the door itself, so it can't be read off the map
  G.DOORS.forEach((d, i) => { const r = G.rng(i * 91 + 5); let best = null; for (let k = 0; k < 40; k++) { const a = r() * 6.283, l = 62 + r() * 34, x = d.x + U.cos(a) * l, z = d.z + U.sin(a) * l, bad = (W.ground(x, z) < 4 ? 9 : 0) + (U.hypot(x - G.START.x, z - G.START.z) < R + 60 ? 9 : 0) + G.TOWNS.filter((t) => U.hypot(t.x - x, t.z - z) < 110).length; if (!best || bad < best.bad) best = { x, z, bad }; if (!bad) break; } d.dark = { x: best.x, z: best.z, id: d.id, name: d.land, door: d, hid: true }; });
  X.hidden = (d) => d.state === "open" && !d.found; X.list = () => G.DOORS.filter(X.hidden).map((d) => d.dark);
  // The dark place this is in, if any
  X.at = (p) => { let b = null, bd = R; for (const q of X.list()) { const l = G.flat(q, p); if (l < bd) { bd = l; b = q; } } return b; };
  X.says = () => { const l = X.on ? G.flat(X.on.door, P.pos) : 999; return l > 170 ? "There's knocking, a long way off" : l > 105 ? "The knocking is louder here" : l > 62 ? "It's close" : "It's very close"; };
  X.find = (d) => { if (!X.hidden(d)) return; d.found = true; X.on = null; W.refresh(); const p = G.v3(d.x, d.y + 3, d.z - 2); F.ring(p, 16, 0x9b3dff, 1); F.puff(p, { n: 50, color: [0x9b3dff, 0x3a2050], speed: 11, up: 5, size: 0.7, life: 1.1 }); F.shake = 0.5; G.audio.play("open"); G.input.rumble(0.7, 0.4, 500); G.hud.place(d.name, "You found it. Now it's on your map"); G.story.save(); };

  // ---- Every frame of play ----
  let clock = 0, wisp = 0, was = null; const stood = new Set(), to = G.v3();
  X.reset = () => { X.on = was = null; X.beat = X.near = 0; clock = 1; stood.clear(); };
  X.update = (dt) => {
    X.beat = U.max(0, X.beat - dt * 2.6); const q = (X.on = G.story.boss() ? null : X.at(P.pos));
    for (const d of G.DOORS) { const l = G.flat(d, P.pos); if (l < FIND && U.abs(P.pos.y - d.y) < 45) X.find(d); if (l < 7 && d.state === "dormant" && P.grounded && !stood.has(d)) { stood.add(d); G.hud.place("An empty doorway", "It doesn't lead anywhere. Someone has oiled the hinges"); } }
    if (q !== was) { was = q; if (q) { clock = 1.2; G.hud.place(q.name, "Something's wrong here"); G.audio.play("dark"); if (!X.told && !G.scenes.on) { X.told = true; G.hud.toast("The staff is pulling", "Go the way the dark is running, and listen for knocking"); } } }
    if (!X.on) { X.near = G.damp(X.near, 0, 2, dt); return; }
    const d = q.door, l = G.flat(d, P.pos); to.set(d.x - P.pos.x, 0, d.z - P.pos.z).normalize(); X.near = 1 - G.clamp((l - FIND) / 210);
    // Knock, knock. Faster and louder the closer he is, and from the right side
    if ((clock -= dt) < 0 && !G.foes.fight) { clock = G.lerp(4.4, 1, X.near); X.beat = 1; G.audio.play("knock", P.pos.clone().addScaledVector(to, G.lerp(16, 3, X.near)), 0.35 + X.near * 0.65); G.input.rumble(0.12 + X.near * 0.3, 0.1, 90); }
    // The dark runs along the ground to the door it came from
    if ((wisp -= dt) < 0) { wisp = G.settings.quality ? 0.07 : 0.14; const a = G.rand(6.283), s = G.rand(2.5, 15), x = P.pos.x + U.cos(a) * s - to.x * 5, z = P.pos.z + U.sin(a) * s - to.z * 5, y = W.space.top(x, z); if (U.abs(y - P.pos.y) < 9) F.puff(G.v3(x, y + G.rand(0.15, 0.9), z), { n: 1, ...(U.random() < 0.6 ? { color: 0x1a0f2a, dark: 0.75, size: 0.62 } : { color: [0x9b3dff, 0xc79bff], size: 0.15 }), speed: 0.4, go: G.v3(to.x, 0, to.z).multiplyScalar(6 + X.near * 5), up: 0.15, drag: 0, life: 1.7 }); }
  };

  // ---- A bank of black cloud over every open door, seen from far off ----
  const N = 15, geo = new T.InstancedBufferGeometry(), quad = new T.PlaneGeometry(2, 2), at = new Float32Array(16 * N * 4), more = new Float32Array(16 * N * 2), k = new Float32Array(16); geo.index = quad.index; geo.setAttribute("position", quad.attributes.position);
  geo.setAttribute("at", new T.InstancedBufferAttribute(at, 4)); geo.setAttribute("more", new T.InstancedBufferAttribute(more, 2));
  const sky = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: W.U, transparent: true, depthWrite: false, vertexShader: "attribute vec4 at; attribute vec2 more; uniform float uTime; varying vec2 v; varying vec3 q; void main(){ v=position.xy; vec3 c=at.xyz; float a=uTime*.03+more.x; c.x+=sin(a)*14.; c.z+=cos(a*1.3)*14.; vec4 m=viewMatrix*vec4(c,1.); m.xy+=position.xy*at.w*vec2(1.,.62); q=vec3(more,-m.z); gl_Position=projectionMatrix*m; }",
    fragmentShader: W.GLSL + `uniform vec3 uFog; uniform float uFogD,uNight; varying vec2 v; varying vec3 q; void main(){ float t=uTime*.045, n=vn(v*2.1+q.x*7.+t)*.6+vn(v*4.7+q.x*13.-t*1.4)*.28+vn(v*10.+q.x*3.+t*2.)*.12, d=length(v); float a=smoothstep(.98,.3,d+(n-.5)*1.1)*smoothstep(.99,.7,d)*q.y*.92*smoothstep(24.,95.,q.z); if(a<.004) discard;
      float lit=smoothstep(.35,.75,n+v.y*.22); vec3 c=mix(vec3(.018,.01,.034),vec3(.12,.085,.17),lit)*(1.-uNight*.45); float f=vn(vec2(uTime*1.7+q.x*31.,q.x*17.)); c+=vec3(.34,.12,.62)*smoothstep(.86,.97,f)*(1.-d)*n; float h=1.-exp(-uFogD*uFogD*q.z*q.z); c=mix(c,uFog,h*.36); gl_FragColor=vec4(c,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); sky.frustumCulled = false; sky.renderOrder = 3; W.scene.add(sky); X.cloud = sky;
  { let i = 0; G.DOORS.forEach((d, n) => { const r = G.rng(n * 37 + 11); for (let j = 0; j < N; j++, i++) { const a = r() * 6.283, l = U.sqrt((j + 0.5) / N) * 165; at.set([U.cos(a + j * 2.4) * l, 74 + r() * 34 - l * 0.09, U.sin(a + j * 2.4) * l, 62 + r() * 40], i * 4); more[i * 2] = r() * 6; } }); }
  const base = at.slice(), mid = G.DOORS.map(() => null);
  // now: at once, with no fading. roll: a scene says how much cloud there is, and how far it's come
  X.sky = (dt, now) => {
    let n = 0; G.DOORS.forEach((d, i) => { const on = d.state === "open" ? 1 : 0, c = on && !d.found ? d.dark : on ? d : mid[i]; k[i] = now ? on : G.damp(k[i], on, on ? 0.5 : 0.9, dt); if (on) { if (!mid[i] || now) mid[i] = { x: c.x, z: c.z }; mid[i].x = G.damp(mid[i].x, c.x, 0.5, dt); mid[i].z = G.damp(mid[i].z, c.z, 0.5, dt); } const r = X.roll; if (r) k[i] = on * r.k; if (k[i] < 0.01 || !mid[i]) return;
      for (let j = 0; j < N; j += G.settings.quality ? 1 : 2) { const s = (i * N + j) * 4, o = n * 4; at[o] = mid[i].x + base[s] + (r ? r.x : 0); at[o + 1] = U.max(8, d.y) + base[s + 1]; at[o + 2] = mid[i].z + base[s + 2] + (r ? r.z : 0); at[o + 3] = base[s + 3] * (G.settings.quality ? 1 : 1.3); more[n * 2] = i + j * 0.37; more[n * 2 + 1] = k[i]; n++; } });
    geo.instanceCount = n; sky.visible = n > 0; geo.attributes.at.needsUpdate = geo.attributes.more.needsUpdate = true;
  };
})();

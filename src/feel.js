// Small things that make the game easier to read: where you'll land, where a big blow is about to land, how a fight went, and a closer look at the last hit.
"use strict";
(() => {
  const T = THREE, P = G.player, F = G.fx, U = Math, X = (G.feel = {}), UP = G.v3(0, 1, 0), Z = G.v3(0, 0, 1);
  const flat = (frag, u) => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: u, vertexShader: "varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: `varying vec2 v; ${frag}` })); m.visible = false; m.renderOrder = 2; m.frustumCulled = false; G.actors.add(m); return m; };
  // Lie it on the floor below p. Says how far down that is, or nothing when there's no floor
  const lay = (m, x, y, z) => { const f = G.foes.floorAt(x, z, y), out = G.space.outside; if (f < G.space.killY || f < -40 || (out && f < 0.2)) return null; m.quaternion.setFromUnitVectors(Z, out && f - G.world.ground(x, z) < 0.05 ? G.space.normal(x, z) : UP); m.position.set(x, f + 0.06, z); return y - f; };

  // ---- Where you'll come down ----
  const spot = flat("uniform float k; void main(){ float r=length(v); float ring=smoothstep(.12,.0,abs(r-.82)), in1=smoothstep(.8,.2,r); gl_FragColor=vec4(mix(vec3(.05,.03,.12),vec3(1.),ring),(ring*.75+in1*.42)*k); }", { k: { value: 0 } });
  const landing = () => { spot.visible = false; if (P.grounded || P.ride || P.state === "swim" || P.state === "dead") return; const gap = lay(spot, P.pos.x, P.pos.y, P.pos.z); if (gap === null || gap < 0.7) return; spot.visible = true; spot.material.uniforms.k.value = G.clamp((gap - 0.7) / 0.8); spot.scale.setScalar(0.5 + U.min(0.5, gap * 0.03)); };

  // ---- Where a big blow will land: it fills up, and hits when it's full ----
  const DANGER = "uniform float k,t; void main(){ float r=length(v); if(r>1.) discard; float edge=smoothstep(.045,.0,abs(r-.955)), fill=smoothstep(k,k-.05,r), front=smoothstep(.09,.0,abs(r-k)); vec3 c=mix(vec3(1.,.16,.1),vec3(1.,.72,.3),front+edge*.4); gl_FragColor=vec4(c*1.3,edge*.8+fill*(.16+r*.16)+front*.45); }";
  const rings = [...Array(5)].map(() => flat(DANGER, { k: { value: 0 } }));
  const danger = () => {
    let n = 0; for (const e of G.space.enemies) { const a = e.act; if (!a || e.gone || n >= rings.length) continue; const c = a.clip, u = a.t / a.dur, w = c.wind, r = c.boom || a.area || (c.ring ? e.r + 1.6 : 0); if (!r || u >= w || u < 0.08) continue; const d = G.flat(e.pos, P.pos); if (d > 24) continue;
      const from = c.leap || w - 0.12, far = c.lunge && !c.through ? U.min(U.max(0, d - e.r - 0.8), (a.lunge || c.lunge) * (w + 0.03 - U.max(u, from)) * a.dur) : 0, on = (c.area && !c.leap ? 1.7 : 0) + U.max(0, far), m = rings[n];
      if (lay(m, e.pos.x - U.sin(e.yaw) * on, e.pos.y + 0.4, e.pos.z - U.cos(e.yaw) * on) === null) continue; m.scale.setScalar(r); m.material.uniforms.k.value = u / w; m.visible = true; n++; }
    for (; n < rings.length; n++) rings[n].visible = false;
  };

  // ---- How a fight went ----
  let f = null, space = null, act = null; X.last = null;
  const GRADES = [["Untouched", 4, (q) => !q.hurt], ["Brilliant", 3, (q) => q.hurt < 2 && (q.dodges > 1 || q.chain > q.sent * 3)], ["Clean fight", 2, (q) => q.hurt < 2]];
  const over = (q) => {
    X.last = q; if (q.sent < 4 || q.boss) return; const g = GRADES.find((g) => g[2](q)); if (!g) return; const exp = U.round(q.sent * g[1] * (1 + G.story.sealed() * 0.12)); q.grade = g[0]; q.exp = exp; P.clean = (P.clean || 0) + (g[1] > 3 ? 1 : 0);
    G.hud.grade(g[0], `${q.sent} shades, best chain ${q.chain}`, `+${exp} EXP`); G.audio.play("gem"); F.spill(exp, P.mid());
  };
  const fight = (real) => {
    if (space !== G.space) { space = G.space; f = null; } const door = space.door; if (door?.tutorial) return; const room = space.rooms?.some((r) => r.on), on = G.foes.fight || room;
    if (on && !f) f = { sent0: P.sent, sent: 0, hurt: 0, dodges: 0, chain: 0, rest: 0 }; if (!f) return; if (P.act !== act) { act = P.act; if (act?.kind === "hurt") f.hurt++; } if (act?.perfect && f.seen !== act) { f.seen = act; f.dodges++; }
    f.sent = P.sent - f.sent0; f.chain = U.max(f.chain, P.chain); f.boss ||= !!G.story.boss(); if (P.state === "dead") { f = null; return; } f.rest = on ? 0 : f.rest + real; if (f.rest > 1.1) { const q = f; f = null; over(q); }
  };
  X.reset = () => { f = null; space = null; spot.visible = false; for (const m of rings) m.visible = false; };
  X.update = (dt, real) => { landing(); danger(); fight(real); };
})();

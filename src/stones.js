// Ten carved stones, one in each old ring. The Doorwright cut them, and they say why he did it. The Journal keeps the ones you've read.
"use strict";
(() => {
  const P = G.player, W = G.world, U = Math, sp = W.space, M = G.mesh, g = G.geo, X = (G.stones = { list: [] });
  const TEXT = [
    ["I build doors. Good ones. They open when they should, and they stay shut when they should.", "Whoever you are, I'm sorry about the second part."],
    ["Black pine doesn't warp and it doesn't rot. Osk said sixteen doors' worth was more than any village needed.", "I told him it was for somebody who was lost. He didn't ask who. He charged me double, and couldn't look at me."],
    ["Tam could swim before he could walk straight. Rowan brought the boat in, and stood there holding the rope.", "I sat here nine days, one for each year of him. Nothing else came back."],
    ["There was a door under the oldest stones that nobody had built. I put my ear to it, out of habit.", "It said my name, the way he used to say it."],
    ["The bar was lighter than I'd expected. I took it down, and still the door wouldn't move.", "It's too heavy, Papa, he said. Make me some more. Make me lots."],
    ["He never asks about his mother. He never asks if the dog is all right. I know what that means. I've known for a while.", "If somebody comes with the bar, I hope I don't win."],
    ["Asta went up into the fells after the boat came back. She said she could hear the thunder there, and not the sea.", "I told her I was building something. She said she knew. She didn't ask me to stop, and I wish she had."],
    ["The door in the fen sank twice before it stood. The third time I hung it in water up to my neck.", "It's good work. That's the worst of it. I was proud of every one."],
    ["He used to bring the yellow leaves home in his pockets. We'd be finding them till spring.", "I asked him, through the door, what color they were. It was quiet for a while, and then he said: dark."],
    ["Sixteen doors, one for every place he ever asked to see. I thought if there were enough of them, he'd be sure to find one.", "I never stopped to think what else would."],
  ];
  const fresh = G.glow(0xffcf7a), dim = G.glow(0x4f7f86), rock = G.ruin.stone({ color: 0xa39a8c, vertex: true });
  const clear = (x, z, y) => !sp.near(x, z, 1.5).some((b) => b.solid && b.max.y > y + 0.4 && b.min.y < y + 2.4 && x > b.min.x - 1.4 && x < b.max.x + 1.4 && z > b.min.z - 1.4 && z < b.max.z + 1.4);
  G.RUINS.forEach((v, i) => {
    let at = null; for (const l of [9.5, 8, 11, 12.5, 6.5, 14, 16, 18]) { for (let k = 0; k < 24 && !at; k++) { const a = 0.4 + i * 1.3 + k * 0.262, x = v.x + U.cos(a) * l, z = v.z + U.sin(a) * l, y = sp.top(x, z); if (U.abs(y - v.y) < 1.2 && clear(x, z, y)) at = { x, y, z }; } if (at) break; } if (!at) return;
    const yaw = U.atan2(v.x - at.x, v.z - at.z), root = new THREE.Group(); root.position.set(at.x, at.y, at.z); root.rotation.set(0.05, yaw, i % 2 ? 0.045 : -0.05); W.scene.add(root);
    M(G.ruin.boxGeo(1.75, 0.34, 1.05), rock, 0, -0.08, 0, root); M(G.ruin.boxGeo(1.3, 2.15, 0.44), rock, 0, 0.2, 0, root); M(G.ruin.boxGeo(1.5, 0.26, 0.6), rock, 0, 2.3, 0, root);
    // The carving: a door, and lines of writing under it
    const r = G.rng(i * 17 + 3), lines = [], line = (x, y, w, h) => { const m = M(g.box(w, h, 0.03), fresh, x, y, 0.235, root); m.castShadow = false; lines.push(m); }; line(-0.22, 1.82, 0.05, 0.52); line(0.22, 1.82, 0.05, 0.52); line(0, 2.09, 0.49, 0.05); line(0, 1.56, 0.49, 0.04); line(0.02, 1.8, 0.05, 0.05); for (let k = 0; k < 5; k++) { let x = -0.44; while (x < 0.4) { const w = U.min(0.45 - x, 0.08 + r() * 0.2); line(x + w / 2, 1.33 - k * 0.19, w, 0.045); x += w + 0.06; } }
    sp.add(at.x, at.y - 0.3, at.z, 1.25, 2.85, 1.25); const s = { ...at, i, name: v.name, text: TEXT[i], read: false, yaw, light(on) { for (const m of lines) m.material = on ? fresh : dim; }, pos: G.v3(at.x + U.sin(yaw) * 1.3, at.y, at.z + U.cos(yaw) * 1.3) }; X.list.push(s);
  });
  X.count = () => X.list.filter((s) => s.read).length; X.all = () => X.count() === X.list.length;
  X.saved = () => X.list.map((s) => (s.read ? 1 : 0)); X.reset = (l) => X.list.forEach((s, i) => { s.read = !!l?.[i]; s.light(!s.read); });
  const read = (s) => {
    const f = G.v3(U.sin(s.yaw), 0, U.cos(s.yaw)); P.pos.set(s.pos.x + f.x * 0.4, s.y, s.pos.z + f.z * 0.4); P.yaw = s.yaw; const p = G.v3(s.x + f.x * 2.7 + f.z * 1.5, s.y + 1.85, s.z + f.z * 2.7 - f.x * 1.5);
    G.towns.talk.read("Cut in the stone", s.name, s.text, { pos: p, look: G.v3(s.x, s.y + 1.15, s.z) }, () => { if (s.read) return; s.read = true; s.light(false); const n = X.count(); P.learn(25 + G.story.sealed() * 6); G.audio.play("full"); G.fx.ring(P.mid(), 2.4, 0xffcf7a, 0.6); G.hud.toast(X.all() ? "You've read them all" : `Carved stone, ${n} of ${X.list.length}`, X.all() ? "Now you know what he knows" : "It's in your Journal"); if (X.all()) P.learn(200 + P.lv * 20); });
  };
  X.uses = () => X.list.filter((s) => G.flat(s.pos, P.pos) < 3).map((s) => ({ pos: s.pos, r: 1.9, label: s.read ? "Read the stone again" : "Read the stone", act: () => read(s) }));
})();

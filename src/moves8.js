// Clips for the second set of combos (arts.js says when each one happens), and a few more of everything else Rowan does.
"use strict";
(() => {
  const A = G.anim, C = A.clip, M = G.moves, U = Math, PI = U.PI;
  const lungeL = { legL: [1.05, 0, -0.12, -1, 0.05], legR: [-0.85, 0, 0.16, -0.18, 0.8] }, lungeR = { legL: [-0.85, 0, -0.16, -0.18, 0.8], legR: [1.05, 0, 0.12, -1, 0.05] }, set = { legL: [0.3, 0, -0.2, -0.6, 0.2], legR: [-0.25, 0, 0.24, -0.6, 0.35] }, low = { legL: [1.2, 0, -0.35, -1.8, 0.45], legR: [-0.1, 0, 0.5, -1.55, 0.8] }, wide = { legL: [0.55, 0, -0.62, -0.9, 0.25], legR: [0.45, 0, 0.62, -0.85, 0.25] }, tuck = { legL: [1.6, 0, -0.1, -2, 0.2], legR: [1.4, 0, 0.1, -1.9, 0.2], pl: 0 }, split = { legL: [1.05, 0, -0.15, -0.35, -0.3], legR: [-1.05, 0, 0.15, -0.7, -0.5], pl: 0 }, tall = { legL: [0.1, 0, -0.1, -0.12, 0.02], legR: [-0.08, 0, 0.12, -0.08, 0.08] };
  const ready = { torso: [-0.14, -0.2, 0], hips: [0, 0, 0], head: [0.08, 0.2, 0], p: [0.05, 0.16, -0.3], d: [-0.35, 0.55, -0.75], armL: [0.3, 0, -0.4, 0.6], ...set };
  const add = (k, ...l) => M[k].push(...l), light = (dur, keys, o) => C(dur, keys, { hit: [0.36], next: 0.56, free: 0.74, reach: 2.7, arc: 0.05, dmg: 11, knock: 3.6, stop: 0.055, swing: [0.18, 0.6], ...o }), heavy = (dur, keys, o) => C(dur, keys, { hit: [0.48], next: 0.74, free: 0.84, reach: 3, arc: -0.1, dmg: 22, knock: 11, lift: 4, stop: 0.12, heavy: true, swing: [0.3, 0.64], ...o });
  const air = (dur, keys, o) => C(dur, keys, { hit: [0.38], next: 0.58, free: 0.8, reach: 2.8, arc: -0.1, dmg: 11, knock: 2.5, lift: 3, stop: 0.05, swing: [0.16, 0.62], tall: true, far: 6, ...o }, A.pose({ pl: 0, ...tuck }));

  // ---- Touchdown: straight out of a landing ----
  M.touchdown = [
    // Folds right down as he lands, and the staff goes round at ankle height
    light(0.44, [[0, { ...low, bob: -0.05, yaw: 0, p: [0.3, -0.08, -0.05], d: [0.9, -0.3, 0.4], torso: [-0.6, -0.8, 0], head: [0.5, 0.6, 0], wL: 0, armL: [0.9, 0, -0.4, 0.1] }], [0.36, { yaw: PI * 1.1, p: [0.24, -0.06, -0.34], d: [0.5, -0.25, -0.85], legR: [0.5, 0, 0.9, -0.15, 0.1] }, "l"], [0.62, { yaw: 2 * PI, p: [-0.1, 0.05, -0.4], d: [-0.8, 0.1, -0.6], torso: [-0.3, 0.6, 0] }, "o"], [1, { yaw: 2 * PI, wL: 1, bob: 0, ...ready }]], { name: "ankles", from: "trip", hit: [0.36], arc: -1, reach: 2.9, dmg: 13, lift: 2 }),
    // Lands into it: the drop goes through his shoulders and out the far end
    light(0.42, [[0, { ...low, p: [0.1, 0.62, 0], d: [0.15, 0.5, 0.85], torso: [0.1, -0.2, 0], head: [-0.1, 0, 0] }], [0.18, { ...low }], [0.36, { ...lungeL, p: [0, 0, -0.52], d: [0, -0.3, -0.95], torso: [-0.85, 0, 0], head: [0.65, 0, 0] }, "i"], [0.6, {}], [1, ready]], { name: "anvil", from: "down", dmg: 14, crack: 1.4 }),
  ];
  // ---- Hammer: what's left of a spin, all in one blow ----
  M.hammer = [
    heavy(0.6, [[0, { yaw: 0, p: [0.42, 0.24, -0.1], d: [1, 0, -0.1], wL: 0, armL: [0.6, 0, -1.2, 0.2], torso: [-0.1, -0.9, 0], ...wide }], [0.34, { yaw: 2 * PI, p: [0.46, 0.4, -0.1] }, "l"], [0.5, { yaw: 2 * PI, wL: 1, p: [0, 0.3, -0.54], d: [-0.1, 0, -1], torso: [-0.3, 0.6, 0], head: [0.2, -0.5, 0], ...lungeL }, "i"], [0.62, { p: [-0.3, 0.5, -0.24], d: [-0.8, 0.5, 0.35], torso: [0.1, 1.4, -0.1], head: [0, -1, 0] }, "o"], [0.82, {}], [1, { yaw: 2 * PI, ...ready }]], { name: "hammer throw", from: "side", hit: [0.5], arc: -0.6, knock: 14, dmg: 25 }),
    heavy(0.62, [[0, { yaw: 0, ...low, p: [0.2, 0.05, -0.2], d: [0.8, -0.3, 0.2], torso: [-0.5, -0.6, 0] }], [0.32, { yaw: PI * 1.6, bob: 0.5, ...tuck, p: [0.1, 0.7, 0], d: [0.1, 0.5, 0.85], torso: [0.3, 0, 0] }, "o"], [0.5, { yaw: 2 * PI, bob: 0, pl: 1, ...lungeR, p: [0, 0.04, -0.52], d: [0, -0.4, -0.9], torso: [-0.8, 0, 0], head: [0.6, 0, 0] }, "i"], [0.78, {}], [1, { yaw: 2 * PI, ...ready }]], { name: "axle", from: "down", hit: [0.5], crack: 1.8, dmg: 25 }),
  ];
  // ---- Rising heel: a kick on the way up ----
  M.heel = [
    air(0.42, [[0, { flip: 0, wL: 0, p: [0.36, 0.2, 0.1], d: [0.4, 0.4, 0.8], armL: [0.8, 0, -1, 0.3], torso: [-0.3, 0, 0], ...split }], [0.32, { flip: 1, torso: [0.4, 0, 0], legL: [1.9, 0, -0.1, -0.05, -0.5], legR: [-0.3, 0, 0.1, -1.1, -0.4] }, "o"], [0.8, { flip: 2 * PI, ...tuck, torso: [0, 0, 0] }, "l"], [1, { flip: 2 * PI }]], { name: "crescent heel", from: "up", foot: "footL", sound: "boot", hit: [0.32], lift: 8, dmg: 12, reach: 2.4 }),
    air(0.4, [[0, { yaw: 0, wL: 0, p: [0.36, 0.3, 0], d: [0.3, 0.8, 0.5], armL: [1.2, 0, -1, 0.3], torso: [0, -0.6, 0], ...tuck }], [0.36, { yaw: PI * 1.4, torso: [0.2, 0.7, 0.2], legL: [0.5, 0, -1.3, -0.05, -0.4], legR: [0.3, 0, 0.1, -1.3, -0.3] }, "o"], [0.8, { yaw: 2 * PI, ...tuck, torso: [0, 0, 0] }, "l"], [1, { yaw: 2 * PI }]], { name: "tornado kick", from: "side", foot: "footL", sound: "boot", hit: [0.38], lift: 7, dmg: 12, reach: 2.5, arc: -0.5 }),
  ];
  // ---- Long reach: back a step, then the whole length of the staff ----
  M.lunge = [
    light(0.46, [[0, { wL: 0, tilt: 0.1, p: [0.36, 0.3, 0.2], d: [-0.05, 0, -1], armL: [1.5, 0, -0.1, 0.1], torso: [0, -1.1, 0], hips: [0, -0.4, 0], head: [0, 1, 0], ...low }], [0.24, {}], [0.4, { tilt: -0.25, gR: -0.35, p: [0.12, 0.36, -0.6], d: [0, 0.02, -1], armL: [-1.1, 0, -0.7, 0.2], torso: [-0.4, 0.8, 0], hips: [0, 0.3, 0], head: [0.3, -0.7, 0], legL: [-1, 0, -0.1, -0.1, 0.9], legR: [1.3, 0, 0.1, -1.2, 0] }, "o"], [0.62, {}], [1, { tilt: 0, gR: 0, wL: 1, ...ready }]], { name: "fathom", from: "back", hit: [0.4], reach: 4, arc: 0.7, dmg: 17, knock: 7, stop: 0.08 }),
    light(0.5, [[0, { p: [0.2, 0.3, 0.12], d: [0, 0.05, -1], torso: [-0.1, -0.8, 0], head: [0, 0.8, 0], ...low }], [0.3, { roll: 0, p: [0.05, 0.3, -0.55], torso: [-0.4, 0.5, 0], head: [0.3, -0.4, 0], ...lungeL }, "o"], [0.42, { p: [0.18, 0.24, 0], torso: [-0.2, -0.7, 0], head: [0.1, 0.7, 0] }], [0.56, { p: [0, 0.3, -0.62], torso: [-0.55, 0.6, 0], head: [0.4, -0.5, 0], ...lungeR }, "o"], [0.72, {}], [1, ready]], { name: "two fathoms", from: "back", hit: [0.3, 0.56], next: 0.66, soft: 7, reach: 3.7, arc: 0.6, dmg: 13, knock: 7, swing: [0.2, 0.6] }),
  ];
  // ---- Sidewinder: round the side of them as he comes out of the dodge ----
  M.sidestep = [
    light(0.44, [[0, { yaw: 0, p: [0.3, 0.1, 0.02], d: [0.7, -0.2, 0.7], torso: [-0.3, -1.2, 0], hips: [0, -0.4, 0], head: [0.1, 1, 0], ...low }], [0.42, { yaw: 2 * PI - 0.3, p: [0, 0.34, -0.54], d: [0, 0.05, -1], torso: [-0.2, 0.4, 0], head: [0.1, -0.3, 0], ...wide }, "o"], [0.6, { yaw: 2 * PI, p: [-0.3, 0.4, -0.22], d: [-0.9, 0.3, 0.2], torso: [-0.1, 1.3, 0], head: [0, -1, 0], ...lungeR }, "o"], [1, { yaw: 2 * PI, ...ready }]], { name: "gate swing", from: "side", hit: [0.42], arc: -0.6, dmg: 14, knock: 6 }),
    light(0.46, [[0, { ...low, wL: 0, p: [0.34, 0.2, 0.1], d: [0.4, 0.2, 0.9], armL: [0.6, 0, -1, 0.2], torso: [-0.5, -0.5, 0.2] }], [0.4, { roll: 0.35, wL: 0, legL: [1.5, 0, -0.9, -0.05, -0.3], legR: [0.1, 0, 0.1, -0.7, 0.4], torso: [0.1, 0.4, 0.35], head: [0, -0.3, -0.4], armL: [-0.4, 0, -1, 0.3] }, "o"], [0.58, {}], [1, { roll: 0, wL: 1, ...ready }]], { name: "side heel", from: "side", foot: "footL", sound: "boot", hit: [0.4], reach: 2.5, dmg: 14, knock: 8 }),
  ];
  // ---- Skimmer: straight across the air and through them ----
  M.skim = [
    air(0.42, [[0, { tilt: -1.1, yaw: 0, p: [0.05, 0.7, -0.2], d: [0.95, 0, -0.2], torso: [0.1, 0, 0], legL: [-0.1, 0, -0.1, -0.2, -0.7], legR: [-0.3, 0, 0.1, -0.4, -0.7] }], [0.7, { yaw: 4 * PI, tilt: -1.3 }, "l"], [1, { yaw: 4 * PI, tilt: 0, ...tuck, p: [0.1, 0.2, -0.3] }, "o"]], { name: "skimmer", from: "side", hit: [0.3, 0.56], soft: 8, dmg: 14, knock: 6, far: 9, arc: -1, swing: [0.1, 0.68], ghost: true, next: 0.66 }),
    air(0.4, [[0, { tilt: -0.5, wL: 0, p: [0.36, 0.3, 0.2], d: [0, 0, -1], armL: [2, 0, -0.2, 0.1], torso: [0, -0.9, 0], ...split }], [0.42, { tilt: -1.2, p: [0.1, 0.5, -0.6], d: [0, 0, -1], armL: [-0.5, 0, -0.6, 0.1], torso: [0.1, 0.7, 0], head: [0.6, 0, 0], legL: [-0.2, 0, -0.1, -0.1, -0.8], legR: [-0.5, 0, 0.1, -0.5, -0.8] }, "o"], [0.68, {}], [1, { tilt: 0, wL: 1, ...tuck, p: [0.1, 0.2, -0.3], torso: [0, 0, 0] }]], { name: "swallow", from: "back", hit: [0.42], dmg: 16, knock: 7, far: 9, ghost: true }),
  ];
  // ---- Aftershock: the slam has barely landed when it goes off again ----
  M.aftershock = [
    heavy(0.62, [[0, { ...low, p: [0, 0, -0.42], d: [0, -0.7, -0.7], torso: [-0.8, 0, 0], head: [0.6, 0, 0] }], [0.26, { ...tall, bob: 0.04, p: [0, 0.8, -0.04], d: [0, 1, 0.1], torso: [0.25, 0, 0], head: [-0.2, 0, 0] }, "o"], [0.46, { ...wide, bob: -0.04, p: [0, 0.02, -0.4], d: [0, -1, -0.05], torso: [-0.5, 0, 0], head: [0.4, 0, 0] }, "i"], [0.78, {}], [1, { bob: 0, ...ready }]], { name: "aftershock", from: "up", hit: [0.46], area: 5, arc: -1, dmg: 20, lift: 8, knock: 5, crack: 3 }),
  ];
  // ---- Far throw: the staff leaves his hand, and comes back to it ----
  M.throw = [
    heavy(0.84, [[0, { wL: 0, p: [0.4, 0.3, 0.1], d: [0.9, 0, 0.4], armL: [1.4, 0, -0.2, 0.2], torso: [0, -1.4, 0], hips: [0, -0.5, 0], head: [0, 1.2, 0], ...low }], [0.24, { torso: [-0.05, -1.6, 0] }], [0.36, { p: [0.1, 0.4, -0.55], d: [-0.4, 0, -1], armL: [-0.8, 0, -1, 0.3], torso: [-0.35, 0.8, 0], head: [0.2, -0.7, 0], ...lungeL }, "i"], [0.5, { wR: 0, armR: [1.5, 0, -0.2, 0.1], torso: [-0.4, 0.9, 0] }, "o"], [0.74, { armR: [1.7, 0, 0.3, 0.15], armL: [-0.2, 0, -0.8, 0.5], torso: [-0.05, 0, 0], head: [0, 0, 0], ...set }], [0.88, { wR: 1, p: [0.36, 0.3, -0.1], d: [0.6, 0.7, 0.3], torso: [0, -0.5, 0] }, "o"], [1, { wL: 1, ...ready }]], { name: "far throw", from: "side", hit: [0.38], reach: 2.2, dmg: 12, knock: 6, lift: 2, swing: [0.24, 0.42], next: 0.86, free: 0.9 }),
  ];
  // ---- Hawk dive: out of the glider, heels first ----
  M.hawk = [
    air(0.5, [[0, { tilt: -0.9, p: [0, 0.7, -0.1], d: [1, 0, 0], torso: [0.2, 0, 0], ...split }], [0.3, { tilt: 0.3, wL: 0, p: [0.36, 0.3, 0.1], d: [0.5, 0.5, 0.7], armL: [0.8, 0, -1.3, 0.2], torso: [0.3, 0, 0], legL: [1.6, 0, -0.1, -0.1, -0.4], legR: [1.3, 0, 0.1, -0.8, -0.3] }, "o"], [0.56, { tilt: 0.55, legL: [1.6, 0, -0.1, 0, -0.5], legR: [1.6, 0, 0.1, 0, -0.5] }, "o"], [1, { tilt: 0, wL: 1, ...tuck, torso: [0, 0, 0], p: [0.1, 0.2, -0.3] }]], { name: "talons", from: "back", foot: "footL", sound: "bootHeavy", hit: [0.52], heavy: true, dmg: 24, knock: 12, lift: 4, far: 16, reach: 2.8, stop: 0.12, ghost: true, next: 0.7, swing: [0.3, 0.66] }),
  ];
  // ---- Thunderhead: in Storm, everything at once ----
  M.bolt = [
    heavy(0.86, [[0, { ...wide, p: [0.1, 0.4, -0.3], d: [0.2, 0.9, -0.3], torso: [-0.3, 0, 0], head: [0.2, 0, 0] }], [0.3, { pl: 0, bob: 0.55, wL: 0, ...tall, p: [0.16, 0.86, -0.02], d: [0, 1, 0], armL: [0.4, 0, -1.5, 0.2], torso: [0.35, 0, 0], head: [-0.3, 0, 0] }, "o"], [0.5, { bob: 0.62 }], [0.6, { pl: 1, bob: 0, wL: 1, ...low, p: [0, 0.02, -0.42], d: [0, -1, -0.1], torso: [-0.7, 0, 0], head: [0.6, 0, 0] }, "i"], [0.84, {}], [1, ready]], { name: "thunderhead", from: "up", hit: [0.6], area: 4.2, arc: -1, dmg: 24, lift: 6, knock: 7, crack: 3, swing: [0.48, 0.66], next: 0.8 }),
  ];
  // ---- Many shadows: he's nowhere, and then everywhere ----
  M.echo = [
    heavy(1, [[0, { ...low, wL: 0, p: [0.32, 0.1, 0.16], d: [0.3, -0.1, 0.95], armL: [0.9, 0, 0.2, 1.4], torso: [-0.4, -1.1, 0], head: [0.2, 1, 0] }], [0.14, { tilt: -0.3 }], [0.24, { tilt: 0, yaw: 2 * PI, p: [-0.2, 0.36, -0.36], d: [-0.8, 0.2, -0.4], torso: [-0.2, 1, 0], head: [0, -0.8, 0], ...lungeL }, "o"], [0.5, { ...tall, torso: [0, 0.3, 0], head: [0, -0.2, 0], p: [0.36, 0.1, -0.1], d: [0.4, -0.7, 0.3], armL: [0.1, 0, -0.3, 0.3] }], [0.8, {}], [1, { yaw: 2 * PI, wL: 1, ...ready }]], { name: "many shadows", from: "side", hit: [0.24], area: 3.4, arc: -1, calm: true, dmg: 16, lift: 3, knock: 4, ghost: true, swing: [0.12, 0.34], next: 0.72, free: 0.72 }),
  ];

  // ---- More of the plain combo ----
  add("light",
    // The staff rolls once over his shoulders and comes off the far one swinging
    light(0.46, [[0, { p: [0.3, 0.44, 0.06], d: [0.8, 0.1, 0.6], torso: [-0.05, -0.8, 0], head: [0, 0.6, 0], ...set }], [0.2, { yaw: 1.4, p: [0, 0.5, 0.16], d: [1, 0, 0], torso: [-0.3, 0, 0], ...low }, "l"], [0.42, { yaw: 2 * PI - 0.2, p: [-0.02, 0.32, -0.52], d: [-0.2, 0, -1], torso: [-0.25, 0.5, 0], head: [0.1, -0.4, 0], ...lungeR }, "o"], [0.6, { yaw: 2 * PI, p: [-0.3, 0.3, -0.22], d: [-0.95, 0.1, 0.2], torso: [-0.2, 1.2, 0], head: [0, -0.9, 0] }, "o"], [1, { yaw: 2 * PI, ...ready }]], { name: "yoke", from: "side", hit: [0.42], arc: -0.2 }),
    // Heel of the hand on the back of the staff, all chest
    light(0.36, [[0, { p: [0, 0.3, -0.1], d: [1, 0.1, 0], torso: [0.15, 0, 0], head: [-0.1, 0, 0], ...set }], [0.34, { p: [0, 0.36, -0.58], d: [1, 0.05, 0], torso: [-0.35, 0, 0], head: [0.3, 0, 0], ...lungeR }, "o"], [0.56, {}], [1, ready]], { name: "crossbar", from: "back", hit: [0.32], reach: 2.2, knock: 5, sound: "boot" }),
    // Up from the hip with the short end, down with the long
    light(0.44, [[0, { p: [0.2, 0.06, -0.12], d: [0.2, 0.7, 0.7], torso: [-0.35, -0.5, 0], ...low }], [0.24, { p: [0.05, 0.44, -0.44], d: [0, 0.6, 0.8], torso: [0.15, 0.3, 0], head: [-0.1, -0.2, 0], ...tall }, "o"], [0.36, { d: [0, 0.95, 0.2], p: [0.04, 0.6, -0.2] }, "l"], [0.54, { p: [0, 0.14, -0.5], d: [0, -0.35, -0.95], torso: [-0.6, 0, 0], head: [0.45, 0, 0], ...lungeL }, "i"], [0.7, {}], [1, ready]], { name: "seesaw", from: "down", hit: [0.24, 0.54], next: 0.66, soft: 5, swing: [0.1, 0.6] }),
    // Plants it, and swings both boots round the staff
    light(0.54, [[0, { p: [0.14, 0.1, -0.4], d: [0, 1, 0], torso: [-0.3, -0.5, 0], ...low }], [0.2, { bob: 0.3, pl: 0, yaw: 0.4, p: [0.16, 0.24, -0.34], side: -0.6, legL: [0.7, 0, -0.5, -0.2, -0.4], legR: [0.6, 0, 0.2, -0.3, -0.4] }, "o"], [0.52, { yaw: 3.6, bob: 0.4, side: -0.9 }, "l"], [0.76, { yaw: 2 * PI, side: 0, bob: 0, pl: 1, ...low }, "o"], [1, { yaw: 2 * PI, ...ready }]], { name: "carousel", from: "side", foot: "footL", sound: "boot", hit: [0.34, 0.52], soft: 5, next: 0.72, arc: -1, reach: 2.5, dmg: 12, knock: 5, swing: [0.18, 0.62] }),
    // Fakes high, goes low
    light(0.42, [[0, { p: [0.05, 0.64, 0], d: [0.2, 0.6, 0.75], torso: [0.2, -0.3, 0], ...tall }], [0.2, { p: [0.05, 0.56, -0.16], d: [0.2, 0.7, 0.2] }], [0.42, { ...low, bob: -0.05, p: [0.05, -0.04, -0.5], d: [-0.3, -0.35, -0.9], torso: [-0.7, 0.5, 0], head: [0.55, -0.4, 0] }, "o"], [0.6, { d: [-0.95, -0.2, 0], torso: [-0.6, 1, 0], head: [0.4, -0.8, 0] }, "o"], [1, { bob: 0, ...ready }]], { name: "feint", from: "trip", hit: [0.42], arc: -0.1 }));
  add("finish",
    // Two crossing cuts, and a pause in the middle of them
    heavy(0.76, [[0, { p: [0.3, 0.5, 0], d: [0.7, 0.6, 0.4], torso: [0.1, -1, 0], head: [0, 0.8, 0], ...set }], [0.24, { p: [-0.1, 0.12, -0.46], d: [-0.5, -0.4, -0.8], torso: [-0.4, 0.8, 0], head: [0.2, -0.6, 0], ...lungeL }, "o"], [0.4, { p: [-0.34, 0.4, -0.05], d: [-0.8, 0.4, 0.5], torso: [-0.1, 1.3, 0], head: [0, -1, 0] }], [0.56, { p: [0.1, 0.24, -0.54], d: [0.4, 0, -0.95], torso: [-0.35, -0.6, 0], head: [0.2, 0.5, 0], ...lungeR }, "i"], [0.66, { p: [0.36, 0.3, -0.1], d: [0.95, 0.1, 0.4], torso: [-0.2, -1.2, 0], head: [0, 1, 0] }, "o"], [0.84, {}], [1, ready]], { name: "crosscut", from: "side", hit: [0.24, 0.56], soft: 10, swing: [0.14, 0.64], arc: -0.6 }),
    // Turns away as if he'd finished, then the far end comes over his shoulder
    heavy(0.74, [[0, { yaw: 0, p: [0.1, 0.3, -0.3], d: [0.3, 0.7, -0.4], ...set }], [0.26, { yaw: PI * 0.9, ...tall, p: [0.1, 0.4, -0.2], d: [0.1, 1, -0.1], torso: [0, 0, 0], head: [0, 0.5, 0] }, "o"], [0.42, { yaw: PI }], [0.54, { yaw: PI * 2, ...lungeL, p: [0, 0.06, -0.52], d: [0, -0.4, -0.9], torso: [-0.75, 0, 0], head: [0.6, 0, 0] }, "i"], [0.8, {}], [1, { yaw: 2 * PI, ...ready }]], { name: "afterthought", from: "down", hit: [0.54], swing: [0.42, 0.62], crack: 1.8 }),
    // Leaps with a knee, twists, and both heels land
    heavy(0.74, [[0, { ...low, wL: 0, p: [0.36, 0.1, 0.1], d: [0.4, 0.2, 0.9], torso: [-0.4, 0, 0] }], [0.3, { bob: 0.5, pl: 0, yaw: PI, ...tuck, torso: [0, 0, 0] }, "o"], [0.48, { yaw: 2 * PI, bob: 0.45, tilt: 0.7, legL: [1.6, 0, -0.1, 0, -0.5], legR: [1.6, 0, 0.1, 0, -0.5], torso: [0.3, 0, 0], armL: [0.6, 0, -1.4, 0.2] }, "i"], [0.6, {}], [0.82, { tilt: 0, bob: 0, pl: 1, ...low, torso: [-0.5, 0, 0] }], [1, { yaw: 2 * PI, wL: 1, ...ready }]], { name: "both barrels", from: "back", foot: "footL", sound: "bootHeavy", hit: [0.48], reach: 2.8, knock: 14 }));
  add("air",
    air(0.38, [[0, { p: [-0.26, 0.4, 0], d: [-0.8, 0.5, 0.4], torso: [0.1, 1, 0] }], [0.4, { p: [0.05, 0.3, -0.52], d: [0.3, 0, -0.95], torso: [-0.3, -0.4, 0], ...split }, "i"], [0.6, { p: [0.34, 0.24, -0.1], d: [0.95, -0.1, 0.3], torso: [-0.2, -1.1, 0] }, "o"], [1, { torso: [0, 0, 0], ...tuck, p: [0.1, 0.2, -0.3] }]], { name: "backhand", from: "side", hit: [0.4] }),
    air(0.42, [[0, { yaw: 0, wL: 0, p: [0.42, 0.3, 0], d: [1, 0, 0], armL: [0.4, 0, -1.4, 0.2], ...split }], [0.76, { yaw: 4 * PI, legL: [0.5, 0, -0.7, -0.2, -0.5], legR: [0.2, 0, 0.7, -0.3, -0.5] }, "l"], [1, { yaw: 4 * PI, wL: 1, ...tuck, p: [0.1, 0.2, -0.3] }]], { name: "sycamore", from: "side", hit: [0.24, 0.5], soft: 5, arc: -1, swing: [0.1, 0.7] }),
    air(0.36, [[0, { p: [0.1, 0.24, 0.1], d: [0, -0.1, -1], torso: [0, -0.6, 0], ...tuck }], [0.4, { p: [0, 0.2, -0.6], d: [0, -0.15, -1], torso: [-0.4, 0.4, 0], tilt: -0.4, ...split }, "o"], [0.64, {}], [1, { tilt: 0, torso: [0, 0, 0], ...tuck, p: [0.1, 0.2, -0.3] }]], { name: "skewer", from: "back", hit: [0.38], reach: 3.2, arc: 0.4 }));
  add("send",
    heavy(0.7, [[0, { yaw: 0, p: [0.3, 0.1, 0], d: [0.7, -0.4, 0.5], torso: [-0.4, -1, 0], ...low }], [0.3, { yaw: PI * 1.2, bob: 0.1, p: [0.3, 0.4, -0.2], d: [0.9, 0.1, -0.2], ...set }, "l"], [0.48, { yaw: 2 * PI, bob: 0, p: [0, 0.36, -0.55], d: [0, 0.1, -1], torso: [-0.2, 0.3, 0], ...lungeL }, "i"], [0.6, { p: [-0.26, 0.7, -0.16], d: [-0.7, 0.7, 0.3], torso: [0.3, 1.3, 0], head: [-0.1, -0.9, 0], legR: [-0.9, 0, 0.1, -0.1, 0.9] }, "o"], [0.86, {}], [1, { yaw: 2 * PI, ...ready }]], { name: "discus", from: "side", hit: [0.48], knock: 13, lift: 7, dmg: 30, stop: 0.16 }));

  // ---- Dodges, hurts, landings, jumps, stances ----
  const roll = (dur, keys) => C(dur, keys, {}, A.pose({ wL: 0, wR: 0, d: [0.4, 0.2, 0.9] })), free = A.pose({ wL: 0, wR: 0, d: [0.3, 0.5, 0.75] });
  // A slide feet first
  M.dodge.ahead.push(roll(0.42, [[0, { tilt: 0.3, ...split, pl: 1 }], [0.3, { tilt: 0.95, bob: 0.02, pl: 0, legL: [0.5, 0, -0.1, -0.1, -0.3], legR: [0.8, 0, 0.1, -1.7, 0.2], torso: [-0.3, 0, 0], head: [-0.2, 0, 0], armL: [-0.4, 0, -0.9, 0.2], armR: [0.6, 0, 0.9, 0.5] }, "o"], [0.7, {}], [1, { tilt: 0, bob: 0, pl: 1, ...low, torso: [-0.3, 0, 0] }]]));
  // A cartwheel back on one hand
  M.dodge.back.push(roll(0.44, [[0, { flip: 0, torso: [0.3, 0, 0], ...set, armL: [2.6, 0, -0.3, 0.1] }], [0.45, { flip: PI, pl: 0, bob: 0.2, torso: [0.2, 0, 0], legL: [0.8, 0, -0.4, -0.1, -0.5], legR: [-0.5, 0, 0.4, -0.3, -0.5], armL: [2.9, 0, -0.2, 0], armR: [2.7, 0, 0.6, 0.2] }, "l"], [0.86, { flip: 2 * PI, bob: 0, pl: 1, ...low, torso: [-0.4, 0, 0], armL: [0.6, 0, -0.5, 0.4], armR: [0.5, 0, 0.5, 0.5] }, "l"], [1, { flip: 2 * PI, ...set, torso: [-0.14, 0, 0] }]]));
  // Spins off the line of it, like a gate
  M.dodge.side.push(roll(0.38, [[0, { yaw: 0, ...set, armL: [0.8, 0, 0.3, 1.4], armR: [0.8, 0, -0.3, 1.4] }], [0.8, { yaw: 2 * PI, roll: 0.15, ...wide, armL: [0.6, 0, -1.4, 0.2], armR: [0.6, 0, 1.4, 0.2] }, "o"], [1, { yaw: 2 * PI, roll: 0, torso: [-0.14, 0, 0], ...set }]]));
  add("hurt",
    C(0.44, [[0, { yaw: 0, torso: [-0.5, 0.6, 0.2], head: [0.4, 0.5, 0.2], ...lungeR, armL: [1.2, 0, -0.2, 1], armR: [1.2, 0, 0.4, 0.4] }], [0.5, { yaw: 2 * PI, ...low, torso: [-0.6, 0, 0], armL: [0.4, 0, -1.2, 0.2], armR: [0.4, 0, 1.2, 0.2] }, "o"], [1, { yaw: 2 * PI, torso: [-0.14, 0, 0], head: [0, 0, 0], armL: [0.3, 0, -0.4, 0.6], armR: [0.3, 0, 0.4, 0.6], ...set }]], {}, free),
    C(0.46, [[0, { torso: [-1, 0, 0], hips: [-0.3, 0, 0], head: [0.7, 0, 0], z: 0.1, armL: [1, 0, 0.3, 1.5], armR: [1, 0, -0.3, 1.5], legL: [0.9, 0, -0.2, -0.3, -0.1], legR: [0.8, 0, 0.2, -0.4, -0.1] }], [0.5, { torso: [-0.6, 0, 0] }], [1, { z: 0, torso: [-0.14, 0, 0], hips: [0, 0, 0], head: [0, 0, 0], armL: [0.3, 0, -0.4, 0.6], armR: [0.3, 0, 0.4, 0.6], ...set }]], {}, free));
  add("land",
    // One knee, one fist, then up
    C(0.42, [[0, { ...low, torso: [-0.8, 0.2, 0], head: [0.7, 0, 0], armL: [0.9, 0, -0.1, 0], armR: [-0.7, 0, 0.9, 0.2] }], [0.45, { head: [0.2, 0, 0] }], [1, { ...tall, torso: [0, 0, 0], head: [0, 0, 0], armL: [0.1, 0, -0.3, 0.4], armR: [0.3, 0, 0.35, 0.7] }]], {}, free),
    // A skip out of it
    C(0.32, [[0, { ...set, torso: [-0.3, 0.2, 0], armL: [0.5, 0, -0.9, 0.3], armR: [0.2, 0, 0.8, 0.3] }], [0.4, { bob: 0.06, legL: [0.9, 0, -0.1, -1.3, 0], legR: [0, 0, 0.1, -0.1, 0.3] }, "o"], [1, { bob: 0, ...tall, torso: [0, 0, 0], armL: [0.1, 0, -0.3, 0.4], armR: [0.3, 0, 0.35, 0.7] }]], {}, free));
  M.jump.push({ legL: [1.5, 0, -0.1, -0.5, -0.4], legR: [-0.9, 0, 0.1, -0.7, -0.6], armL: [1.4, 0, -1, 0.3], armR: [-0.5, 0, 1, 0.3] }, { legL: [0.1, 0, -0.1, -1.7, -0.5], legR: [0.2, 0, 0.1, -1.5, -0.5], armL: [-0.7, 0, -0.6, 0.3], armR: [-0.6, 0, 0.7, 0.4] }, { legL: [1, 0, -0.5, -1.5, -0.2], legR: [-0.2, 0, 0.3, -0.9, -0.5], armL: [2.8, 0, -0.2, 0.2], armR: [0.2, 0, 0.6, 0.6] });
  M.guard.push(
    // Staff behind his back, one hand out: come on, then
    A.pose({ wL: 0, legL: [0.5, 0, -0.2, -0.9, 0.25], legR: [-0.35, 0, 0.3, -0.7, 0.5], p: [0.28, 0.16, 0.2], d: [0.5, 0.8, 0.3], armL: [1.5, 0, 0.05, 0.25], torso: [-0.05, -0.8, 0], head: [0, 0.8, 0] }),
    // Point down, weight on the back foot
    A.pose({ legL: [0.7, 0, -0.1, -0.5, 0], legR: [-0.1, 0, 0.35, -1.1, 0.5], p: [0.12, 0.46, -0.16], d: [0.1, -0.7, -0.7], torso: [0.05, -0.4, 0], head: [0.05, 0.4, 0] }));

  // ---- At rest ----
  const rest = A.pose({ ...tall, torso: [0, 0, 0], hips: [0, 0, 0], head: [0, 0, 0], p: [0.26, 0.12, -0.16], d: [0, 1, 0], wL: 0, armL: [0.05, 0, -0.18, 0.2] }), up = { ...tall, torso: [0, 0, 0], hips: [0, 0, 0], head: [0, 0, 0], p: [0.26, 0.12, -0.16], d: [0, 1, 0], armL: [0.05, 0, -0.18, 0.2], bob: 0 };
  add("idle",
    // Shades his eyes and looks out over the land
    C(4, [[0, {}], [0.14, { armL: [2.2, 0, 0.5, 1.7], torso: [-0.08, 0.3, 0], head: [0, 0.5, 0] }, "o"], [0.4, { torso: [-0.08, -0.35, 0], head: [0, -0.6, 0] }], [0.62, {}], [0.76, { torso: [-0.05, 0, 0], head: [0.05, 0, 0] }], [1, up]], {}, rest),
    // Down on one knee to run his fingers through the grass
    C(4.4, [[0, {}], [0.18, { ...low, torso: [-0.5, 0, 0], head: [-0.2, 0, 0], armL: [1.1, 0, -0.1, 0.1], p: [0.32, 0.1, -0.2] }], [0.36, { armL: [0.9, 0, -0.5, 0.1] }], [0.52, { armL: [1.1, 0, 0.1, 0.15] }], [0.66, { armL: [1.7, 0, 0, 1.5], head: [0.05, 0, 0] }], [0.84, {}], [1, up]], {}, rest),
    // A slow form: one long push, one long pull
    C(5, [[0, {}], [0.16, { ...low, wL: 1, p: [0.2, 0.2, 0], d: [0.2, 0.1, -1], torso: [-0.15, -0.8, 0], head: [0, 0.7, 0] }], [0.36, { ...lungeL, p: [0.02, 0.3, -0.52], torso: [-0.25, 0.5, 0], head: [0.1, -0.4, 0] }], [0.5, { d: [-0.9, 0.2, -0.3], p: [-0.2, 0.4, -0.36], torso: [-0.1, 1, 0], head: [0, -0.8, 0] }], [0.7, { ...tall, legL: [1.3, 0, -0.1, -1.5, -0.2], p: [0, 0.7, -0.14], d: [1, 0.1, 0], torso: [0.05, 0, 0], head: [0, 0, 0] }], [0.84, {}], [1, { wL: 0, ...up }]], {}, rest),
    // Tosses it end over end and catches it without looking
    C(2.6, [[0, { p: [0.32, 0.2, -0.36], d: [0, 1, 0] }], [0.2, { p: [0.32, 0.05, -0.34], ...set }], [0.34, { p: [0.3, 0.95, -0.4], d: [0, 0, -1], ...tall, head: [-0.3, 0, 0] }, "o"], [0.44, { p: [0.3, 1.15, -0.4], d: [0, -1, 0], head: [0, 0.6, 0] }, "l"], [0.54, { p: [0.3, 0.95, -0.4], d: [0, 0, 1] }, "l"], [0.66, { p: [0.32, 0.2, -0.34], d: [0, 1, 0], bob: -0.03 }, "i"], [1, up]], {}, rest),
    // Rolls his neck, then his shoulders
    C(3.4, [[0, {}], [0.16, { head: [0, 0, 0.45] }], [0.32, { head: [-0.35, 0, 0] }], [0.46, { head: [0, 0, -0.45] }], [0.6, { head: [0, 0, 0], torso: [0.12, 0, 0], armL: [-0.5, 0, -0.5, 0.4] }], [0.76, { torso: [-0.15, 0, 0], armL: [0.5, 0, -0.2, 0.7] }], [1, up]], {}, rest));
  add("win",
    // Kicks it up off the ground and snatches it out of the air
    C(1.2, [[0, { ...set, wL: 0, p: [0.2, -0.2, -0.4], d: [1, 0, 0] }], [0.24, { legR: [1.3, 0, 0, -0.6, -0.3], legL: [0, 0, -0.1, -0.1, 0], p: [0.25, 0.7, -0.45], d: [0.2, 0.9, 0] }, "o"], [0.44, { ...tall, p: [0.36, 0.5, -0.2], d: [0.3, 0.9, 0.2], armL: [0.1, 0, -0.4, 1.4], torso: [0.08, 0.2, 0], head: [0, -0.2, 0] }, "o"], [1, { p: [0.36, 0.1, -0.16], d: [0, 1, 0] }]], {}),
    // A bow, staff out behind
    C(1.5, [[0, { ...tall }], [0.28, { wL: 0, p: [0.4, 0.2, 0.2], d: [0.5, 0.3, 0.8], armL: [0.9, 0, 0.4, 1.6], torso: [-0.8, 0, 0], head: [0.3, 0, 0], legL: [0.5, 0, -0.1, -0.1, -0.3], legR: [-0.2, 0, 0.2, -0.7, 0.3] }, "o"], [0.62, {}], [1, { ...tall, torso: [0, 0, 0], head: [0, 0, 0], p: [0.3, 0.12, -0.16], d: [0, 1, 0], armL: [0.1, 0, -0.2, 0.3] }]], {}));
  // ---- For the story: the staff held up while a sail comes out of it, and a man at a door ----
  M.unfurl = [C(4.6, [[0, { ...set, wL: 1, p: [0, 0.2, -0.4], d: [1, 0, 0], torso: [-0.2, 0, 0], head: [-0.2, 0, 0] }], [0.14, { ...low, torso: [-0.4, 0, 0], head: [0, 0, 0] }], [0.3, { ...wide, p: [0, 0.82, -0.12], d: [1, 0, 0], torso: [0.14, 0, 0], head: [0.35, 0, 0], bob: 0.02 }, "o"], [0.55, { hips: [0, 0, 0.06], torso: [0.16, 0.12, 0.05] }], [0.8, { hips: [0, 0, -0.06], torso: [0.12, -0.12, -0.05] }], [1, { hips: [0, 0, 0], torso: [0.12, 0, 0], head: [0.1, 0, 0] }]])];
  M.wonder = [C(5, [[0, { ...low, wL: 0, p: [0.36, 0.1, -0.2], d: [0, 1, 0], torso: [-0.55, 0, 0], head: [0, 0, 0], armL: [1, 0, -0.1, 0.1] }], [0.5, { armL: [1.2, 0, 0, 1.1], head: [-0.15, 0, 0] }], [1, { torso: [-0.45, 0, 0] }]])];
  const him = (keys) => C(5, keys, {});
  M.vigil = {
    // An ear to the door, and one hand flat on it
    listen: him([[0, { ...set, wL: 0, wR: 1, p: [0.3, 0.05, -0.1], d: [0.1, 1, 0], torso: [-0.35, 0.3, 0], head: [-0.1, 0.8, 0.25], armL: [1.7, 0, -0.2, 0.7] }], [0.5, { torso: [-0.4, 0.34, 0], head: [-0.15, 0.85, 0.3] }], [1, { torso: [-0.35, 0.3, 0] }]]),
    // Down on his knees, holding on to the key
    kneel: him([[0, { legL: [0.2, 0, -0.15, -2.1, 0.8], legR: [0.2, 0, 0.15, -2.1, 0.8], wL: 1, p: [0, 0.16, -0.36], d: [0, 1, 0.06], torso: [-0.4, 0, 0], head: [-0.5, 0, 0] }], [0.5, { torso: [-0.46, 0, 0] }], [1, { torso: [-0.4, 0, 0] }]]),
    // Planing a board, over and over
    plane: him([[0, { ...set, wL: 1, p: [0, 0.1, -0.24], d: [1, 0, 0], torso: [-0.4, 0, 0], head: [-0.1, 0, 0] }], ...[0, 1, 2, 3].flatMap((i) => [[(i + 0.4) / 4, { ...lungeL, p: [0, 0, -0.5], torso: [-0.8, 0, 0] }, "o"], [(i + 1) / 4, { ...set, p: [0, 0.1, -0.24], torso: [-0.4, 0, 0] }]])]),
    // Standing with his back to everything
    stand: him([[0, { ...tall, wL: 1, p: [0, 0.02, -0.36], d: [0, 1, 0], torso: [-0.08, 0, 0], head: [-0.25, 0, 0] }], [0.5, { torso: [-0.12, 0, 0] }], [1, { torso: [-0.08, 0, 0] }]]),
  };
  Object.assign(M.vigil, {
    // On his knees before the First Door with nothing in his hands, asking it something
    ask: him([[0, { legL: [0.2, 0, -0.15, -2.1, 0.8], legR: [0.2, 0, 0.15, -2.1, 0.8], wL: 0, wR: 0, torso: [-0.12, 0, 0], head: [0.28, 0, 0.05], armL: [0.35, 0, -0.12, 0.5], armR: [0.95, 0.1, 0.1, 0.7] }], [0.5, { torso: [-0.17, 0.03, 0], armR: [1.1, 0.1, 0.1, 0.55] }], [1, { torso: [-0.12, 0, 0], armR: [0.95, 0.1, 0.1, 0.7] }]]),
    // Still on his knees, and holding up the last of his keys
    give: him([[0, { legL: [0.2, 0, -0.15, -2.1, 0.8], legR: [0.2, 0, 0.15, -2.1, 0.8], wL: 0, wR: 0, torso: [-0.1, 0, 0], head: [0.2, 0, 0], armL: [0.15, 0, -0.1, 0.4], armR: [1.35, 0, 0.02, 0.35] }], [0.5, { torso: [-0.13, 0, 0] }], [1, { torso: [-0.1, 0, 0] }]]),
    // Sitting on a step beside someone
    sit: him([[0, { pl: 0, bob: -0.45, legL: [1.5, 0, -0.1, -1.35, 0], legR: [1.44, 0, 0.1, -1.3, 0], wL: 0, wR: 0, torso: [-0.2, 0, 0], head: [-0.12, 0.25, 0.1], armL: [0.75, 0, -0.32, 0.55], armR: [0.6, 0, 0.05, 0.85] }], [0.5, { torso: [-0.23, 0, 0], head: [-0.17, 0.25, 0.1] }], [1, { torso: [-0.2, 0, 0], head: [-0.12, 0.25, 0.1] }]]),
  });
  const HURT = { legL: [1.25, 0, -0.16, -1.5, 0.25], legR: [-0.15, 0, 0.16, -1.5, 0.7], armL: [0.55, 0.75, 0.25, 1.75] };
  M.escape = {
    // On one knee with a hand to his ribs. He gets up, and turns his key in the air
    up: C(2.1, [[0, { ...HURT, wR: 1, wL: 0, p: [0.34, 0.1, -0.24], d: [0.08, 1, 0.05], torso: [-0.6, 0.1, 0], head: [-0.25, 0, 0] }], [0.24, { torso: [-0.52, 0.06, 0], head: [0.3, 0, 0] }], [0.46, { torso: [-0.56, 0.1, 0] }], [0.6, { ...set, armL: [0.5, 0.75, 0.25, 1.75], torso: [-0.3, 0.1, 0], head: [0.15, 0, 0] }, "o"], [0.72, { wR: 1, p: [0.3, 0.5, -0.1], d: [0.3, 0.9, 0.3], torso: [0.08, -0.4, 0] }, "o"], [0.82, { p: [0.34, 0.32, -0.42], d: [-0.4, 0.5, -0.8], torso: [-0.2, 0.35, 0], armL: [0.2, 0, -0.6, 0.6] }, "i"], [1, {}]], {}),
    // A few running steps, and a dive
    run: C(1.05, [[0, { wR: 1, wL: 0, p: [0.34, 0.06, -0.12], d: [0.1, 0.4, 0.9], torso: [-0.35, 0, 0], head: [0.15, 0, 0], legL: [0.2, 0, 0, -0.5, 0], legR: [-0.1, 0, 0, -0.4, 0], armL: [0.3, 0, -0.15, 1] }], [0.16, { legL: [1, 0, 0, -0.7, 0.1], legR: [-0.7, 0, 0, -0.9, 0.5], armL: [-0.8, 0, -0.15, 1] }], [0.34, { legL: [-0.7, 0, 0, -0.9, 0.5], legR: [1, 0, 0, -0.7, 0.1], armL: [0.9, 0, -0.15, 1] }], [0.5, { pl: 1, legL: [1, 0, 0, -1, 0.1], legR: [-0.5, 0, 0, -0.7, 0.6], torso: [-0.55, 0, 0], armL: [-0.6, 0, -0.2, 0.7] }], [0.66, { pl: 0, bob: 0, tilt: -0.5, legL: [0.9, 0, -0.05, -1.5, 0.4], legR: [-0.45, 0, 0.05, -0.5, 0.7], torso: [-0.2, 0, 0], head: [0.5, 0, 0], armL: [2.4, 0, -0.15, 0.3], p: [0.3, 0.45, -0.3], d: [0.1, 0.3, -0.9] }, "o"], [1, { tilt: -1.1, legL: [-0.1, 0, -0.05, -0.6, 0.7], legR: [-0.3, 0, 0.05, -0.3, 0.7] }]], {}),
    // The last time. Both knees, and the key goes out of his hand
    fall: C(2.6, [[0, { ...HURT, wR: 1, wL: 0, p: [0.34, 0.1, -0.24], d: [0.08, 1, 0.05], torso: [-0.6, 0.1, 0], head: [-0.2, 0, 0] }], [0.2, { torso: [-0.45, 0, 0], head: [0.25, 0, 0] }], [0.42, { wR: 0, legL: [0.25, 0, -0.16, -2.05, 0.8], legR: [0.2, 0, 0.16, -2.1, 0.8], torso: [-0.3, 0, 0.04], head: [0.1, 0, 0], armR: [0.3, 0, 0.25, 0.35], armL: [0.3, 0, -0.25, 0.35] }, "i"], [0.7, { torso: [-0.5, 0, 0], head: [-0.5, 0, 0], armR: [0.35, 0, 0.1, 0.3], armL: [0.35, 0, -0.1, 0.3] }], [1, { torso: [-0.54, 0, 0], head: [-0.55, 0, 0] }]], {}),
  };
  // Slow somersaults, tucked round the staff
  M.charge.push(C(3, [[0, { pl: 0, flip: 0, ...tuck, p: [0, 0.2, -0.3], d: [1, 0, 0], torso: [-0.5, 0, 0], head: [-0.3, 0, 0] }], [1, { flip: -2 * PI, torso: [-0.8, 0, 0] }, "l"]], { name: "wheel", loop: 0.8 }));
})();

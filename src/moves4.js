// The combos you find later on, and what the newest shades do.
"use strict";
(() => {
  const A = G.anim, C = A.clip, M = G.moves, PI = Math.PI;
  const set = { legL: [0.3, 0, -0.2, -0.6, 0.2], legR: [-0.25, 0, 0.24, -0.6, 0.35] }, low = { legL: [1.15, 0, -0.25, -1.7, 0.45], legR: [-0.15, 0, 0.35, -1.5, 0.8] }, tuck = { legL: [1.5, 0, -0.1, -1.9, 0.2], legR: [1.3, 0, 0.1, -1.8, 0.2], pl: 0 }, split = { legL: [0.9, 0, -0.1, -0.5, -0.2], legR: [-0.8, 0, 0.1, -0.9, -0.4], pl: 0 }, lungeL = { legL: [0.95, 0, -0.1, -0.85, 0.05], legR: [-0.72, 0, 0.14, -0.25, 0.75] }, lungeR = { legL: [-0.72, 0, -0.14, -0.25, 0.75], legR: [0.95, 0, 0.1, -0.85, 0.05] }, ready = { torso: [-0.14, -0.35, 0], hips: [0, -0.2, 0], head: [0.08, 0.5, 0], p: [0.05, 0.16, -0.3], d: [-0.35, 0.55, -0.75] };
  // Whirlwind: round and round, and you can steer it
  const whirl = (keys, o) => C(1.15, keys, { hit: [0.16, 0.32, 0.48, 0.64, 0.84], soft: 9, next: 0.9, free: 0.95, reach: 3.1, arc: -1, dmg: 26, knock: 13, lift: 6, stop: 0.05, heavy: true, from: "side", swing: [0.05, 0.9], ...o });
  M.whirl = [
    whirl([[0, { ...ready, ...set, yaw: 0, p: [0.3, 0.2, -0.16], d: [1, 0.02, -0.05], torso: [-0.12, -0.3, 0] }], [0.7, { yaw: 8 * PI, legL: [0.4, 0, -0.45, -0.7, 0.2], legR: [-0.35, 0, 0.45, -0.7, 0.4] }, "l"], [0.86, { yaw: 10 * PI, p: [0.1, 0.5, -0.4], d: [0.4, 0.4, -0.8], torso: [-0.2, 0.5, 0] }, "l"], [1, { yaw: 10 * PI, ...ready, ...set }]], { name: "whirlwind" }),
    whirl([[0, { ...ready, ...set, yaw: 0, wL: 0, p: [0.12, 0.86, -0.06], d: [1, 0.04, 0], armL: [0.3, 0, -1.2, 0.3], torso: [0, 0, 0] }], [0.34, { yaw: 4 * PI }, "l"], [0.4, { p: [0.3, 0.1, -0.2], d: [1, -0.1, 0], ...low, torso: [-0.4, 0, 0] }], [0.78, { yaw: 9 * PI }, "l"], [0.88, { yaw: 10 * PI, bob: 0.2, p: [0, 0.5, -0.42], d: [-0.5, 0.5, -0.7] }, "l"], [1, { yaw: 10 * PI, bob: 0, ...ready, ...set, wL: 1 }]], { name: "high and low" }),
  ];
  // The third jump in a row, and rolling out of a long fall
  const ball = { legL: [1.9, 0, -0.1, -2.1, 0.3], legR: [1.8, 0, 0.1, -2.1, 0.3], torso: [-0.9, 0, 0], head: [-0.6, 0, 0], pl: 0, wL: 1, wR: 1, p: [0.02, 0.1, -0.36], d: [1, 0.1, 0] };
  M.triple = [
    C(0.86, [[0, { ...split, flip: 0, torso: [0.25, 0, 0], armL: [2.8, 0, -0.4, 0.2], wL: 0, p: [0.3, 0.6, 0], d: [0.3, 0.9, 0.2] }], [0.16, { ...ball }], [0.86, { flip: -4 * PI }, "o"], [1, { flip: -4 * PI, ...split, torso: [0, 0, 0], head: [0, 0, 0] }]]),
    C(0.9, [[0, { ...split, side: 0, flip: 0, torso: [0.2, 0, 0], armL: [2.8, 0, -1, 0.1], wL: 0, p: [0.35, 0.5, 0], d: [0.5, 0.85, 0] }], [0.45, { yaw: 2 * PI, flip: 0, ...tuck, wL: 1, p: [0, 0.2, -0.36], d: [1, 0, 0] }], [0.9, { yaw: 2 * PI, flip: -2 * PI }, "o"], [1, { yaw: 2 * PI, flip: -2 * PI, ...split }]]),
  ];
  M.tumble = [
    C(0.46, [[0, { ...low, torso: [-0.7, 0, 0], head: [-0.3, 0, 0], p: [0.02, 0.1, -0.36], d: [1, 0.1, 0], flip: 0, bob: 0 }], [0.16, { ...ball, bob: -0.25, flip: -0.5 }], [0.78, { flip: -2 * PI, bob: -0.35 }, "l"], [1, { flip: -2 * PI, bob: 0, pl: 1, ...low, torso: [-0.3, 0, 0], head: [0.1, 0, 0] }]]),
    C(0.5, [[0, { ...low, torso: [-0.7, 0.4, 0], head: [-0.3, 0, 0], p: [0.02, 0.1, -0.36], d: [1, 0.1, 0], flip: 0, roll: 0, bob: 0 }], [0.18, { ...ball, bob: -0.25, flip: -0.5, roll: 0.45 }], [0.78, { flip: -2 * PI, bob: -0.35, roll: 0.2 }, "l"], [1, { flip: -2 * PI, bob: 0, pl: 1, roll: 0, ...low, torso: [-0.3, -0.2, 0], head: [0.1, 0, 0] }]]),
  ];
  // Crescent: a swing so hard it carries on without you
  const cres = (keys, o) => C(0.7, keys, { hit: [0.5], next: 0.7, free: 0.8, reach: 3.2, arc: -0.1, dmg: 24, knock: 12, lift: 5, stop: 0.09, heavy: true, from: "side", swing: [0.34, 0.68], ...o });
  M.crescent = [
    cres([[0, { ...low, p: [0.3, 0.1, 0.1], d: [0.7, -0.2, 0.7], torso: [-0.25, -1.2, 0], hips: [0, -0.6, 0], head: [0.1, 1.2, 0] }], [0.34, { p: [0.34, 0.12, 0.14], torso: [-0.25, -1.45, 0] }], [0.52, { p: [0, 0.28, -0.5], d: [-0.2, 0.05, -1], torso: [-0.3, 0.3, 0], hips: [0, 0.3, 0], head: [0.2, 0, 0], ...lungeL }, "i"], [0.68, { p: [-0.3, 0.34, -0.2], d: [-1, 0.2, 0.2], torso: [-0.1, 1.3, 0], head: [0, -0.9, 0] }, "o"], [1, { ...ready, ...set }]], { name: "crescent" }),
    cres([[0, { ...low, p: [0.2, -0.05, 0], d: [0.3, -0.8, 0.5], torso: [-0.5, -0.7, 0], head: [0.4, 0.7, 0] }], [0.34, { torso: [-0.6, -0.9, 0] }], [0.52, { yaw: PI, p: [0.02, 0.3, -0.48], d: [0, 0.1, -1], torso: [-0.1, 0, 0], ...split, bob: 0.25 }, "i"], [0.68, { yaw: 2 * PI, p: [-0.1, 0.7, -0.2], d: [-0.2, 0.95, 0.2], torso: [0.2, 0.4, 0], bob: 0.3 }, "o"], [1, { yaw: 2 * PI, bob: 0, pl: 1, ...ready, ...set }]], { name: "rising crescent", from: "up" }),
  ];
  // Comet: shoulder down, tip first, and nothing stops it
  M.comet = [C(0.78, [[0, { ...low, p: [0.18, 0.2, 0.05], d: [-0.05, 0, -1], torso: [-0.5, -0.6, 0], head: [0.4, 0.6, 0] }], [0.14, { tilt: -0.5, bob: 0.05, p: [0, 0.34, -0.55], d: [0, 0.05, -1], torso: [-0.75, 0.3, 0], head: [0.9, -0.3, 0], legL: [0.3, 0, -0.06, -0.9, -0.4], legR: [-0.7, 0, 0.06, -0.3, -0.6], pl: 0 }, "o"], [0.58, { roll: 0 }], [0.74, { tilt: 0.1, bob: 0, pl: 1, ...low, torso: [-0.3, 0.6, 0] }, "o"], [1, { tilt: 0, ...ready, ...set }]], { name: "comet", hit: [0.6], next: 0.72, free: 0.8, reach: 2.8, arc: -0.2, dmg: 24, knock: 14, lift: 6, stop: 0.08, heavy: true, from: "back", swing: [0.08, 0.66], ghost: true })];

  // ---- Shades ----
  const claw = { wR: 0, wL: 0 };
  Object.assign(M.foe, {
    // A bite off the back legs
    snap: C(0.8, [[0, claw], [0.36, { torso: [0.2, 0, 0], head: [-0.4, 0, 0], legL: [0.9, 0, -0.1, -1.3, 0.3], legR: [0.8, 0, 0.1, -1.3, 0.3] }, "o"], [0.5, { torso: [-0.12, 0, 0], head: [0.5, 0, 0], legL: [-0.6, 0, -0.1, -0.2, 0.3], legR: [-0.6, 0, 0.1, -0.2, 0.3], bob: 0.1 }, "i"], [0.7, {}], [1, { torso: [0, 0, 0], head: [0, 0, 0], bob: 0, ...set }]], { wind: 0.48, reach: 1.7, arc: 0.3, dmg: 11, lunge: 10 }),
    leapbite: C(1.05, [[0, claw], [0.36, { torso: [0.12, 0, 0], legL: [1.1, 0, -0.1, -1.6, 0.4], legR: [1, 0, 0.1, -1.6, 0.4], armL: [-0.2, 0, -0.1, 0.4], armR: [-0.2, 0, 0.1, 0.4] }, "o"], [0.42, {}], [0.56, { bob: 0.3, pl: 0, tilt: 0.15, legL: [-0.9, 0, -0.1, -0.2, -0.4], legR: [-0.8, 0, 0.1, -0.2, -0.4], armL: [1.3, 0, -0.1, 0.2], armR: [1.3, 0, 0.1, 0.2], head: [0.4, 0, 0] }, "o"], [0.7, { bob: 0, tilt: 0, pl: 1, ...set, armL: [0.2, 0, -0.1, 0.2], armR: [0.2, 0, 0.1, 0.2] }, "i"], [1, { torso: [0, 0, 0], head: [0, 0, 0] }]], { wind: 0.56, leap: 0.42, up: 5.5, reach: 1.7, arc: 0, dmg: 13, lunge: 16 }),
    // A scythe, all the way round
    reap: C(1.45, [[0, {}], [0.38, { p: [0.36, 0.42, 0.06], d: [0.6, 0.6, 0.6], torso: [0.1, -1.3, 0], head: [0, 1.2, 0], ...set }, "o"], [0.5, { torso: [0.12, -1.45, 0] }], [0.62, { yaw: PI, p: [0.1, 0.12, -0.46], d: [-0.6, -0.1, -0.8], torso: [-0.3, 0.6, 0], ...lungeR }, "i"], [0.72, { yaw: 2 * PI, p: [-0.26, 0.2, -0.3], d: [-1, 0, 0.1], torso: [-0.1, 1, 0] }, "l"], [1, { yaw: 2 * PI, ...set, torso: [-0.2, 0, 0], p: [0.1, 0.1, -0.3], head: [0, 0, 0] }]], { wind: 0.56, reach: 3.3, arc: -1, dmg: 22, lunge: 8, push: 10, tired: 0.6 }),
    // Calls more of them in
    call: C(1.9, [[0, { wL: 0 }], [0.3, { p: [0.2, 0.95, -0.05], d: [0, 1, 0], armL: [2.8, 0, -0.5, 0.2], torso: [0.3, 0, 0], head: [-0.4, 0, 0], legL: [0.1, 0, -0.1, -0.1, 0], legR: [0, 0, 0.1, -0.1, 0] }, "o"], [0.62, { torso: [0.36, 0.1, 0] }], [0.7, { p: [0.12, 0.1, -0.4], armL: [0.8, 0, -0.9, 0.3], torso: [-0.4, 0, 0], head: [0.3, 0, 0], ...low }, "i"], [1, { ...set, torso: [-0.14, 0, 0], head: [0, 0, 0] }]], { wind: 0.66, call: true, tired: 2.5 }),
    // Both feet, and a ring to jump
    quake: C(2, [[0, claw], [0.4, { ...low, torso: [-0.5, 0, 0], armL: [-0.7, 0, -0.5, 0.6], armR: [-0.7, 0, 0.5, 0.6] }, "o"], [0.48, { bob: 0.4, ...tuck, torso: [0.1, 0, 0], armL: [2.8, 0, -0.4, 0.4], armR: [2.8, 0, 0.4, 0.4] }, "o"], [0.58, { bob: 0, pl: 1, ...low, armL: [0.7, 0, 0.1, 0.2], armR: [0.7, 0, -0.1, 0.2], torso: [-0.9, 0, 0], head: [0.7, 0, 0] }, "i"], [0.82, {}], [1, { ...set, torso: [-0.2, 0, 0], head: [0, 0, 0], armL: [0.3, 0, -0.35, 0.6], armR: [0.3, 0, 0.35, 0.6] }]], { wind: 0.57, ring: 13, dmg: 24, tired: 2 }),
  });
})();

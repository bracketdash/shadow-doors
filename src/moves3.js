// More moves: climbing, attacks that use what's around you, and attacks chosen by where the target is (below, above, behind, either side, very big).
"use strict";
(() => {
  const A = G.anim, C = A.clip, M = G.moves, PI = Math.PI;
  const lungeL = { legL: [0.95, 0, -0.1, -0.85, 0.05], legR: [-0.72, 0, 0.14, -0.25, 0.75] }, lungeR = { legL: [-0.72, 0, -0.14, -0.25, 0.75], legR: [0.95, 0, 0.1, -0.85, 0.05] }, set = { legL: [0.3, 0, -0.2, -0.6, 0.2], legR: [-0.25, 0, 0.24, -0.6, 0.35] }, low = { legL: [1.15, 0, -0.25, -1.7, 0.45], legR: [-0.15, 0, 0.35, -1.5, 0.8] }, tuck = { legL: [1.5, 0, -0.1, -1.9, 0.2], legR: [1.3, 0, 0.1, -1.8, 0.2], pl: 0 }, split = { legL: [0.9, 0, -0.1, -0.5, -0.2], legR: [-0.8, 0, 0.1, -0.9, -0.4], pl: 0 }, ready = { torso: [-0.14, -0.2, 0], hips: [0, -0.1, 0], head: [0.08, 0.3, 0], p: [0.05, 0.16, -0.3], d: [-0.35, 0.55, -0.75] };
  const hang = { pl: 0, z: -0.12, tilt: 0, torso: [0.04, 0, 0], hips: [0, 0, 0], head: [0.35, 0, 0], armL: [2.62, 0, -0.1, 0.32], armR: [2.62, 0, 0.1, 0.32], legL: [0.2, 0, -0.06, -0.5, -0.5], legR: [0.3, 0, 0.06, -0.7, -0.4], wR: 0, wL: 0 };
  const rise = { pl: 1, z: 0, tilt: 0, roll: 0, torso: [-0.12, 0, 0], head: [0.05, 0, 0], armL: [0.1, 0, -0.3, 0.5], armR: [0.1, 0, 0.3, 0.5], ...set };

  // ---- Up and over a ledge ----
  M.climb = [
    // Push down, a knee up, and stand
    C(0.4, [[0, hang], [0.3, { torso: [-0.45, 0, 0], armL: [1.2, 0, -0.35, 1.1], armR: [1.2, 0, 0.35, 1.1], legL: [0.5, 0, -0.1, -1.1, -0.3], head: [0.2, 0, 0] }, "o"], [0.58, { torso: [-0.7, 0.2, 0], armL: [0.6, 0, -0.35, 0.1], armR: [0.5, 0, 0.35, 0.1], legL: [1.7, 0, -0.2, -1.9, 0.2], legR: [-0.3, 0, 0.1, -0.5, -0.5], z: 0 }], [1, rise]]),
    // One pull, and over in a flip
    C(0.46, [[0, hang], [0.2, { torso: [-0.2, 0, 0], armL: [1.9, 0, -0.2, 1.3], armR: [1.9, 0, 0.2, 1.3], ...tuck }, "o"], [0.8, { flip: -2 * PI, ...tuck, armL: [1, 0, -0.3, 1.2], armR: [1, 0, 0.3, 1.2], torso: [-0.5, 0, 0], z: 0 }], [1, { flip: -2 * PI, ...rise }]], { hop: 0.75 }),
    // Both legs swung up to one side
    C(0.42, [[0, hang], [0.42, { roll: -1.15, torso: [0, 0, 0.35], legL: [0.3, 0, -0.5, -0.3, -0.5], legR: [0.7, 0, -0.1, -0.5, -0.5], armL: [0.4, 0, -0.6, 0.2], armR: [1.4, 0, 1, 0.3], z: 0 }, "o"], [0.72, { roll: -0.5, ...low }], [1, rise]], { hop: 0.25 }),
  ];
  M.vault = [
    C(0.26, [[0, { ...hang, armL: [1.2, 0, -0.2, 0.4], armR: [1.2, 0, 0.2, 0.4], ...tuck, torso: [-0.5, 0, 0] }], [0.5, { torso: [-0.75, 0, 0], armL: [0.3, 0, -0.4, 0], armR: [0.3, 0, 0.4, 0], z: 0 }], [1, rise]], { hop: 0.35 }),
    C(0.28, [[0, { ...hang, armL: [0.9, 0, -0.3, 0.2], armR: [1.5, 0, 0.4, 0.4], legL: [0.9, 0, -0.6, -0.2, -0.4], legR: [1.1, 0, 0, -0.3, -0.4], torso: [-0.2, 0, 0.3] }], [0.5, { roll: -0.7, z: 0 }], [1, rise]], { hop: 0.35 }),
  ];

  // ---- With whatever's there. till: how long the move steers you ----
  const stunt = (dur, keys, o) => C(dur, keys, { hit: [0.72], next: 0.84, free: 0.88, till: 0.74, reach: 3, arc: -1, dmg: 30, knock: 9, lift: 6, stop: 0.11, heavy: true, from: "down", swing: [0.5, 0.82], ghost: true, ...o });
  M.wall = [
    // Up it, off it, and down on their heads
    stunt(0.72, [[0, { ...split, p: [0.2, 0.3, 0], d: [0.3, 0.4, 0.9], torso: [-0.3, 0, 0] }], [0.2, { tilt: 0.75, legL: [1.5, 0, -0.1, -0.9, 0.2], legR: [1.1, 0, 0.1, -1.5, 0.2], pl: 0, torso: [-0.2, 0, 0], wL: 0, armL: [0.6, 0, -1, 0.5] }, "o"], [0.32, { tilt: 0.95, legL: [1.6, 0, -0.1, -1.6, 0.3], legR: [1.5, 0, 0.1, -1.5, 0.3] }], [0.62, { wL: 1, tilt: 0, flip: 2 * PI, p: [0, 0.7, 0], d: [0, 0.4, 0.95], torso: [0.3, 0, 0], ...split }, "l"], [0.72, { flip: 2 * PI, p: [0, 0.04, -0.42], d: [0, -0.5, -0.86], torso: [-0.7, 0, 0], head: [0.5, 0, 0], ...low, pl: 1 }, "i"], [1, { flip: 2 * PI, ...ready, ...set }]], { name: "wall smash", area: 2.8, crack: 2.4 }),
    // Up it, and back with both feet
    stunt(0.68, [[0, { ...split, p: [0.3, 0.3, 0.05], d: [0.4, 0.4, 0.8], wL: 0, armL: [0.8, 0, -0.8, 0.6] }], [0.2, { tilt: 0.8, legL: [1.5, 0, -0.1, -1.4, 0.2], legR: [1.4, 0, 0.1, -1.2, 0.2], pl: 0 }, "o"], [0.34, { tilt: 0.95 }], [0.58, { tilt: 1.35, yaw: 2 * PI, legL: [1.5, 0, -0.1, -1.7, 0], legR: [1.5, 0, 0.1, -1.7, 0], torso: [-0.4, 0, 0] }], [0.7, { yaw: 2 * PI, tilt: 1.35, legL: [0.35, 0, -0.08, -0.05, 0.1], legR: [0.35, 0, 0.08, -0.05, 0.1], torso: [0, 0, 0], armL: [-0.5, 0, -0.9, 0.2] }, "i"], [0.82, {}], [1, { yaw: 2 * PI, tilt: 0, ...ready, ...set, wL: 1, pl: 1 }]], { name: "wall kick", from: "back", foot: "footR", sound: "boot", knock: 14, lift: 5, arc: -0.2, reach: 3.2, bump: 0.7 }),
  ];
  M.pole = [
    stunt(0.86, [[0, { ...tuck, wR: 0, wL: 0, armL: [2, 0, -0.2, 0.2], armR: [2, 0, 0.2, 0.2], torso: [-0.2, 0, 0] }], [0.16, { tilt: -1.35, armL: [2.95, 0, -0.12, 0.05], armR: [2.95, 0, 0.12, 0.05], torso: [0.1, 0, 0], head: [0.6, 0, 0], legL: [0.1, 0, -0.35, -0.05, -0.6], legR: [-0.1, 0, 0.35, -0.05, -0.6] }, "o"], [0.5, { roll: 0.25, legL: [0.6, 0, -0.5, -0.1, -0.5], legR: [-0.5, 0, 0.4, -0.2, -0.5] }], [0.8, { roll: 0, legL: [0, 0, -0.1, 0, -0.6], legR: [0, 0, 0.1, 0, -0.6] }], [1, { tilt: 0, wR: 1, wL: 1, ...ready, ...set, pl: 1 }]], { name: "pole swing", hit: [0.3, 0.5, 0.72], till: 0.86, next: 0.9, free: 0.93, soft: 11, area: 3.5, calm: true, foot: "footL", sound: "boot", swing: [0.14, 0.82], from: "side", stow: true, knock: 12 }),
    stunt(0.8, [[0, { ...tuck, wR: 0, wL: 0, armL: [2, 0, -0.2, 0.2], armR: [2, 0, 0.2, 0.2] }], [0.16, { tilt: -1.2, side: 0, armL: [2.95, 0, -0.12, 0.05], armR: [2.95, 0, 0.12, 0.05], head: [0.5, 0, 0], legL: [1, 0, -0.1, -1.6, 0], legR: [0.9, 0, 0.1, -1.6, 0] }, "o"], [0.34, { legL: [-0.1, 0, -0.08, 0, 0.1], legR: [-0.1, 0, 0.08, 0, 0.1] }, "i"], [0.78, { legL: [-0.2, 0, -0.08, -0.05, 0.1] }], [1, { tilt: 0, wR: 1, wL: 1, ...ready, ...set, pl: 1 }]], { name: "pole kick", hit: [0.36, 0.56, 0.74], till: 0.86, next: 0.9, free: 0.93, soft: 12, area: 3.5, calm: true, foot: "footR", sound: "boot", swing: [0.2, 0.84], from: "side", stow: true, knock: 13 }),
  ];
  // Loose things, hit like a ball
  M.bat = [
    C(0.46, [[0, { p: [0.3, 0.3, 0], d: [0.7, 0.7, 0.3], torso: [-0.1, -1.1, 0], hips: [0, -0.5, 0], head: [0, 1, 0], ...set }], [0.26, { p: [0.34, 0.36, 0.04], torso: [0, -1.35, 0] }], [0.42, { p: [0, 0.1, -0.46], d: [0.05, -0.2, -1], torso: [-0.3, 0.1, 0], hips: [0, 0.2, 0], head: [0.1, 0, 0], ...lungeL }, "i"], [0.6, { p: [-0.3, 0.5, -0.1], d: [-0.7, 0.7, 0.3], torso: [0.05, 1.3, 0], hips: [0, 0.6, 0], head: [0, -1, 0] }, "o"], [1, { p: [-0.24, 0.4, -0.1], torso: [0, 0.8, 0], ...set }]], { name: "batter up", hit: [0.42], next: 0.64, free: 0.76, reach: 3, arc: 0, dmg: 20, knock: 11, lift: 4, stop: 0.07, heavy: true, swing: [0.24, 0.62], from: "side" }),
    C(0.5, [[0, { p: [0.28, 0.5, 0.05], d: [0.3, 0.8, 0.5], torso: [0.1, -1, 0], ...set }], [0.24, { p: [0.3, 0.62, 0.08], torso: [0.2, -1.2, 0] }], [0.42, { p: [0.04, -0.06, -0.42], d: [0.1, -0.7, -0.7], torso: [-0.5, 0, 0], head: [0.3, 0, 0], ...low }, "i"], [0.62, { p: [-0.24, 0.62, -0.14], d: [-0.5, 0.85, 0.1], torso: [0.25, 1, 0], head: [-0.1, -0.7, 0], ...set }, "o"], [1, { torso: [0, 0.6, 0] }]], { name: "chip shot", hit: [0.42], next: 0.66, free: 0.78, reach: 3, arc: 0, dmg: 20, knock: 9, lift: 7, stop: 0.07, heavy: true, swing: [0.26, 0.64], from: "up" }),
  ];
  // A long way off: one big leap
  M.leap = [
    stunt(0.62, [[0, { ...low, p: [0.2, 0.2, 0], d: [0.4, 0.3, 0.9], torso: [-0.5, -0.3, 0] }], [0.16, { ...split, p: [0.1, 0.7, 0], d: [0.1, 0.6, 0.8], torso: [0.3, 0, 0] }, "o"], [0.6, { flip: -2 * PI, ...tuck, p: [0, 0.72, 0], d: [0, 0.3, 0.95] }], [0.72, { flip: -2 * PI, p: [0, 0.02, -0.42], d: [0, -0.55, -0.83], torso: [-0.75, 0, 0], head: [0.5, 0, 0], ...low, pl: 1 }, "i"], [1, { flip: -2 * PI, ...ready, ...set }]], { name: "leap smash", area: 2.7, crack: 2.2, dmg: 24 }),
    stunt(0.6, [[0, { ...low, p: [0.2, 0.2, -0.1], d: [0.9, 0.2, 0.2], torso: [-0.4, -0.6, 0] }], [0.18, { ...split, side: 0, p: [0, 0.3, -0.3], d: [1, 0, 0] }, "o"], [0.66, { side: -2 * PI, ...tuck }], [0.74, { side: -2 * PI, p: [-0.2, 0.1, -0.35], d: [-0.8, -0.3, -0.5], torso: [-0.4, 0.8, 0], ...lungeL, pl: 1 }, "i"], [1, { side: -2 * PI, ...ready, ...set }]], { name: "barrel slash", dmg: 24, from: "side", lift: 4, knock: 10 }),
  ];

  // ---- Where the target is ----
  // You're in the air and it's on the ground: straight down at it
  const plunge = (dur, keys, o) => C(dur, keys, { hit: [0.5], next: 0.74, free: 0.84, reach: 2.7, arc: -1, dmg: 20, knock: 4, lift: 6.5, stop: 0.09, heavy: true, from: "down", swing: [0.12, 0.62], area: 2.3, calm: true, crack: 1.9, ghost: true, ...o });
  M.plunge = [
    // Point first
    plunge(0.5, [[0, { ...tuck, p: [0, 0.55, -0.25], d: [0, -1, -0.1], torso: [0.1, 0, 0], head: [-0.2, 0, 0] }], [0.2, { p: [0, 0.7, -0.2], legL: [1.2, 0, -0.3, -2, 0], legR: [1, 0, 0.3, -2, 0] }], [0.5, { p: [0, 0.2, -0.3], d: [0, -1, -0.12], torso: [-0.5, 0, 0], head: [0.4, 0, 0], ...low, pl: 1 }, "i"], [0.7, {}], [1, { ...ready, ...set }]], { name: "down stab" }),
    // One long cut from the shoulder to the floor
    plunge(0.46, [[0, { ...split, p: [0.22, 0.66, 0.05], d: [0.45, 0.5, 0.75], torso: [0.3, -0.8, 0], head: [-0.2, 0.7, 0] }], [0.24, { p: [0.26, 0.74, 0.08], torso: [0.4, -1, 0] }], [0.5, { p: [-0.08, 0, -0.42], d: [-0.35, -0.55, -0.75], torso: [-0.65, 0.5, 0], head: [0.5, -0.4, 0], ...lungeL, pl: 1 }, "i"], [0.68, { p: [-0.24, -0.02, -0.22], d: [-0.8, -0.45, 0.3], torso: [-0.5, 0.9, 0] }, "o"], [1, { ...ready, ...set }]], { name: "down slash", area: 0, arc: -0.2, reach: 3 }),
    // Over and over, like a saw
    plunge(0.5, [[0, { ...tuck, p: [0, 0.5, -0.3], d: [0, 0.4, -0.9], torso: [-0.4, 0, 0] }], [0.48, { flip: -4 * PI, p: [0, 0.4, -0.42], d: [0, 0, -1] }, "l"], [0.54, { flip: -4 * PI, p: [0, 0, -0.42], d: [0, -0.55, -0.83], ...low, torso: [-0.7, 0, 0], head: [0.4, 0, 0], pl: 1 }, "o"], [1, { flip: -4 * PI, ...ready, ...set }]], { name: "buzz saw", hit: [0.26, 0.5], soft: 7, area: 2.2 }),
    // Both heels, and up again off their head
    plunge(0.44, [[0, { ...tuck, wL: 0, armL: [1.6, 0, -1, 0.3], p: [0.36, 0.5, 0], d: [0.3, 1, 0.3] }], [0.5, { legL: [0.5, 0, -0.06, -0.1, 0.4], legR: [0.45, 0, 0.06, -0.1, 0.4], torso: [-0.1, 0, 0] }, "i"], [0.62, { ...tuck }, "o"], [1, { ...split, wL: 1, p: [0.05, 0.3, -0.3], d: [0.2, 0.6, 0.7] }]], { name: "stomp", foot: "footR", sound: "boot", pogo: true, crack: 0, area: 2 }),
  ];
  // It's up there and you're down here
  const rising = (dur, keys, o) => C(dur, keys, { hit: [0.42], next: 0.6, free: 0.8, reach: 2.7, arc: -0.4, dmg: 13, knock: 2, lift: 6, stop: 0.05, from: "up", swing: [0.12, 0.66], tall: true, ...o });
  M.rising = [
    rising(0.4, [[0, { ...low, p: [0.2, -0.05, -0.15], d: [0.4, -0.8, 0.3], torso: [-0.4, -0.5, 0] }], [0.42, { ...split, p: [0, 0.6, -0.35], d: [0, 0.8, -0.6], torso: [0.2, 0.1, 0], head: [-0.3, 0, 0] }, "o"], [0.62, { p: [-0.12, 0.75, -0.05], d: [-0.3, 0.8, 0.5], torso: [0.35, 0.4, 0] }], [1, { torso: [0, 0, 0] }]], { name: "sky cut" }),
    rising(0.42, [[0, { ...low, wL: 0, p: [0.36, 0.1, 0], d: [0.3, 0.9, 0.3], armL: [0.4, 0, -0.7, 0.8] }], [0.42, { pl: 0, tilt: 0.35, legL: [2.3, 0, -0.05, -0.1, -0.4], legR: [-0.2, 0, 0.1, -0.9, -0.5], torso: [0.2, 0, 0], armL: [-0.6, 0, -1, 0.3], head: [-0.2, 0, 0] }, "o"], [0.6, {}], [1, { tilt: 0, ...split, wL: 1 }]], { name: "sky kick", foot: "footL", sound: "boot" }),
    rising(0.44, [[0, { ...low, p: [0.1, 0.1, -0.3], d: [1, 0.1, 0], yaw: 0 }], [0.6, { yaw: 4 * PI, ...tuck, p: [0, 0.62, -0.3], d: [1, 0.35, -0.2], torso: [0.1, 0, 0] }, "o"], [1, { yaw: 4 * PI, ...split }]], { name: "whirl up", hit: [0.24, 0.44], soft: 6 }),
  ];
  // It's behind you. Drawn facing away, so you strike without looking
  const behind = (dur, keys, o) => C(dur, keys, { hit: [0.32], next: 0.56, free: 0.72, reach: 2.8, arc: -0.1, dmg: 13, knock: 6, lift: 0, stop: 0.055, from: "back", swing: [0.08, 0.5], ...o });
  M.behind = [
    behind(0.4, [[0, { yaw: PI, p: [0.24, 0.2, -0.2], d: [0.1, -0.1, 1], torso: [-0.1, 0.2, 0], head: [0, -0.9, 0], ...set }], [0.32, { p: [0.26, 0.22, 0.3], d: [0, 0, 1], torso: [0.25, 0.5, 0], head: [0, -1.2, 0], ...lungeL }, "o"], [0.5, {}], [1, { yaw: 2 * PI, ...ready, ...set }]], { name: "back jab" }),
    behind(0.42, [[0, { yaw: PI, wL: 0, p: [0.34, 0, -0.2], d: [0.1, 1, 0.1], armL: [0.6, 0, -0.5, 0.6], torso: [-0.6, 0, 0], ...set }], [0.32, { torso: [-1.15, 0, 0], head: [0.8, 0, 0], legL: [-1.7, 0, -0.05, -0.05, 0.4], legR: [0.5, 0, 0.1, -0.4, 0.1], armL: [1.4, 0, -0.4, 0.2] }, "o"], [0.48, {}], [1, { yaw: 2 * PI, ...ready, ...set, wL: 1 }]], { name: "mule kick", foot: "footL", sound: "boot", knock: 9 }),
    behind(0.4, [[0, { yaw: PI, p: [0.3, 0.3, -0.05], d: [0.8, 0.4, 0.3], torso: [-0.1, -0.7, 0], ...set }], [0.34, { yaw: 1.9 * PI, p: [0.1, 0.24, -0.44], d: [0.2, 0.05, -1], torso: [-0.2, 0, 0], ...lungeR }, "i"], [0.56, { yaw: 2 * PI, p: [-0.26, 0.24, -0.24], d: [-0.95, 0.1, 0.1], torso: [-0.15, 0.9, 0], head: [0, -0.6, 0] }, "o"], [1, { yaw: 2 * PI, ...ready, ...set }]], { name: "turn on it", from: "side", hit: [0.36] }),
  ];
  // One on each side
  M.between = [
    C(0.44, [[0, { p: [0.05, 0.3, -0.25], d: [0.2, 0.9, 0.2], torso: [0, 0, 0], ...low }], [0.32, { p: [0, 0.24, -0.02], d: [0, 0, -1], torso: [-0.1, 0, 0], legL: [0.95, 0, -0.1, -0.6, 0], legR: [-0.95, 0, 0.1, -0.3, 0.6] }, "i"], [0.52, {}], [1, { ...ready, ...set }]], { name: "both ends", hit: [0.32], next: 0.58, free: 0.72, reach: 2.8, area: 2.7, calm: true, arc: -1, dmg: 14, knock: 7, lift: 2, stop: 0.07, from: "back", swing: [0.1, 0.5] }),
    C(0.46, [[0, { ...low, p: [0.1, 0.1, -0.3], d: [1, 0, 0] }], [0.3, { pl: 0, bob: 0.45, legL: [0.1, 0, -1.45, -0.05, -0.3], legR: [0.1, 0, 1.45, -0.05, -0.3], yaw: PI / 2, wL: 0, p: [0.2, 0.7, 0], d: [0.2, 1, 0], armL: [0.3, 0, -1.4, 0.2], torso: [0, 0, 0] }, "o"], [0.5, {}], [1, { yaw: 0, bob: 0, pl: 1, wL: 1, ...ready, ...set }]], { name: "split kick", hit: [0.3], next: 0.6, free: 0.74, reach: 2.6, area: 2.6, calm: true, arc: -1, dmg: 14, knock: 8, lift: 3, stop: 0.07, from: "back", swing: [0.1, 0.52], foot: "footL", sound: "boot" }),
  ];
  // It's twice your size: go for the head
  M.big = [
    C(0.46, [[0, { ...low, p: [0.1, 0.4, 0], d: [0.2, 0.6, 0.8], torso: [-0.2, -0.3, 0] }], [0.26, { ...split, bob: 0.9, p: [0.05, 0.74, 0], d: [0, 0.5, 0.9], torso: [0.35, 0, 0] }, "o"], [0.44, { bob: 0.8, p: [0, 0.3, -0.45], d: [0, 0.1, -1], torso: [-0.4, 0, 0] }, "i"], [0.62, { bob: 0.2, p: [0, 0, -0.38], d: [0, -0.7, -0.7] }], [1, { bob: 0, pl: 1, ...ready, ...set }]], { name: "head chop", hit: [0.42], next: 0.62, free: 0.76, reach: 3, arc: 0, dmg: 14, knock: 3, stop: 0.06, from: "down", swing: [0.2, 0.62], tall: true }),
    C(0.48, [[0, { ...low, p: [0.3, 0.2, 0], d: [0.9, 0.2, 0.3], torso: [-0.2, -0.8, 0] }], [0.62, { yaw: 2 * PI, bob: 0.8, ...split, p: [0, 0.4, -0.42], d: [-0.6, 0.1, -0.8], torso: [-0.1, 0.5, 0] }, "o"], [1, { yaw: 2 * PI, bob: 0, pl: 1, ...ready, ...set }]], { name: "ear ringer", hit: [0.4], next: 0.64, free: 0.78, reach: 3, arc: -0.2, dmg: 14, knock: 3, stop: 0.06, from: "side", swing: [0.16, 0.66], tall: true }),
  ];

  // ---- What the newer shades do ----
  const claw = { wR: 0, wL: 0 };
  Object.assign(M.foe, {
    fuse: C(0.95, [[0, { ...claw, ...low, armL: [0.6, 0, -0.9, 1.4], armR: [0.6, 0, 0.9, 1.4] }], [0.3, { bob: 0.12, armL: [2.4, 0, -0.7, 0.6], armR: [2.4, 0, 0.7, 0.6], torso: [0.15, 0, 0], ...set }, "o"], [0.45, { yaw: 0.35, bob: 0 }], [0.6, { yaw: -0.35, bob: 0.14 }], [0.72, { yaw: 0.35, bob: 0 }], [0.86, { yaw: 0, bob: 0.3, ...tuck, armL: [3, 0, -1, 0.2], armR: [3, 0, 1, 0.2] }, "o"], [1, {}]], { wind: 0.88, boom: 3.3, dmg: 24 }),
    thrust: C(1, [[0, {}], [0.4, { p: [0.26, 0.24, 0.22], d: [-0.08, 0.02, -1], torso: [0.1, -1.1, 0], head: [0, 1, 0], ...low }, "o"], [0.48, {}], [0.56, { p: [0.02, 0.28, -0.56], d: [0, 0, -1], torso: [-0.5, 0.6, 0], head: [0.35, -0.5, 0], ...lungeL }, "o"], [0.76, {}], [1, { ...set, torso: [-0.2, 0, 0], p: [0.1, 0.1, -0.3] }]], { wind: 0.5, reach: 3.5, arc: 0.75, dmg: 18, lunge: 6 }),
    charge: C(1.5, [[0, {}], [0.34, { p: [0.2, 0.2, 0], d: [-0.05, 0, -1], torso: [-0.6, -0.4, 0], head: [0.5, 0.4, 0], ...low }, "o"], [0.42, {}], [0.52, { ...lungeL, torso: [-0.8, 0, 0], head: [0.7, 0, 0], p: [0.1, 0.22, -0.34] }], [0.61, { ...lungeR }], [0.7, { ...lungeL }], [0.8, { ...low, torso: [0, 0, 0], tilt: 0.15 }, "o"], [1, { ...set, tilt: 0, torso: [-0.2, 0, 0], p: [0.1, 0.1, -0.3] }]], { wind: 0.46, reach: 1.1, end: 0.74, through: true, dmg: 22, lunge: 21 }),
    swoop: C(1.35, [[0, { ...claw, pl: 0, tilt: -0.2, legL: [0.1, 0, -0.1, -0.7, -0.4], legR: [0, 0, 0.1, -0.6, -0.4], armL: [0.1, 0, -1.2, 0], armR: [0.1, 0, 1.2, 0] }], [0.36, { tilt: 0.5, bob: 0.25, armL: [0.2, 0, -1.9, 0], armR: [0.2, 0, 1.9, 0], head: [-0.2, 0, 0] }, "o"], [0.5, { tilt: -1.2, bob: 0, armL: [-0.7, 0, -0.5, 0], armR: [-0.7, 0, 0.5, 0], head: [0.9, 0, 0] }, "i"], [0.68, {}], [0.8, { tilt: 0.3, armL: [0.1, 0, -1.7, 0], armR: [0.1, 0, 1.7, 0], head: [0, 0, 0] }, "o"], [1, { tilt: -0.2, armL: [0.1, 0, -0.6, 0], armR: [0.1, 0, 0.6, 0] }]], { wind: 0.42, reach: 0.75, end: 0.7, through: true, dmg: 14, lunge: 15 }),
    flurry: C(1.05, [[0, {}], [0.3, { p: [0.3, 0.5, 0], d: [0.6, 0.6, 0.4], torso: [0.1, -1, 0], ...set }, "o"], [0.4, {}], [0.48, { yaw: PI, p: [0.1, 0.2, -0.45], d: [-0.4, 0, -0.9], torso: [-0.2, 0.4, 0], ...split, bob: 0.12 }, "l"], [0.58, { yaw: 2 * PI, p: [-0.2, 0.15, -0.4], d: [-0.8, -0.1, -0.5], ...lungeR, bob: 0, pl: 1 }, "l"], [0.76, { torso: [-0.3, 0.8, 0] }], [1, { yaw: 2 * PI, ...set, torso: [-0.2, 0, 0], p: [0.1, 0.1, -0.3] }]], { wind: 0.44, reach: 2.4, arc: -0.3, dmg: 17, lunge: 13 }),
    roll: C(1.9, [[0, claw], [0.3, { ...low, bob: -0.05, torso: [-1, 0, 0], head: [0.4, 0, 0], armL: [1, 0, -0.2, 1.6], armR: [1, 0, 0.2, 1.6] }, "o"], [0.38, { ...tuck, pl: 1, z: 0.15 }], [0.78, { flip: -10 * PI, pl: 0, ...tuck, torso: [-1.1, 0, 0] }, "l"], [0.84, { flip: -10 * PI, pl: 1, z: 0, ...low }, "o"], [1, { ...set, torso: [-0.2, 0, 0], head: [0, 0, 0] }]], { wind: 0.42, reach: 0.5, end: 0.8, through: true, dmg: 22, lunge: 14.5, tired: 1 }),
  });
})();

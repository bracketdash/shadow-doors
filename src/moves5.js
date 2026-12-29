// Flips, handsprings and wall kicks, and two ways to balance on a staff.
"use strict";
(() => {
  const A = G.anim, C = A.clip, M = G.moves, PI = Math.PI;
  const set = { legL: [0.3, 0, -0.2, -0.6, 0.2], legR: [-0.25, 0, 0.24, -0.6, 0.35] }, low = { legL: [1.15, 0, -0.25, -1.7, 0.45], legR: [-0.15, 0, 0.35, -1.5, 0.8] }, tuck = { legL: [1.7, 0, -0.1, -2, 0.2], legR: [1.55, 0, 0.1, -1.95, 0.2], pl: 0 }, split = { legL: [0.9, 0, -0.1, -0.5, -0.2], legR: [-0.8, 0, 0.1, -0.9, -0.4], pl: 0 };
  // One hand on the staff, held out of the way
  const carry = { wL: 0, wR: 1, p: [0.36, 0.3, -0.06], d: [0.35, 0.85, 0.3] }, long = { legL: [-0.35, 0, -0.05, -0.2, -0.8], legR: [-0.3, 0, 0.05, -0.12, -0.8], pl: 0 }, up = { armL: [2.9, 0, -0.35, 0.1] }, calm = { torso: [0, 0, 0], head: [0, 0, 0], hips: [0, 0, 0] };

  // ---- In the air ----
  M.back = [
    // Tucked tight
    C(0.56, [[0, { ...calm, ...carry, ...up, ...long, flip: 0, torso: [0.35, 0, 0], head: [0.4, 0, 0] }], [0.3, { ...tuck, flip: 1.5, torso: [-0.5, 0, 0], head: [-0.2, 0, 0], armL: [1.2, 0, -0.3, 0.9] }, "i"], [0.74, { flip: 5.4 }, "l"], [0.88, { flip: 2 * PI, ...split, torso: [-0.1, 0, 0], armL: [0.6, 0, -1.3, 0.3] }, "o"], [1, { flip: 2 * PI }]]),
    // Laid out long, and slower
    C(0.66, [[0, { ...calm, ...carry, ...up, ...long, flip: 0, torso: [0.4, 0, 0], head: [0.5, 0, 0], armL: [2.9, 0, -0.8, 0.1] }], [0.8, { flip: 2 * PI - 0.35, torso: [0.25, 0, 0], armL: [1.4, 0, -1.4, 0.1] }, "l"], [1, { flip: 2 * PI, ...split, ...calm }, "o"]]),
    // One leg leads, and the other chases it
    C(0.62, [[0, { ...calm, ...carry, ...up, flip: 0, pl: 0, legL: [1.6, 0, -0.1, -0.15, -0.5], legR: [-0.4, 0, 0.1, -0.5, -0.6], torso: [0.3, 0, 0] }], [0.45, { flip: 2.9, legL: [0.6, 0, -0.1, -0.5, -0.5], legR: [1.2, 0, 0.1, -0.4, -0.5], armL: [2, 0, -1.2, 0.2] }, "l"], [0.86, { flip: 2 * PI, ...split }, "l"], [1, { flip: 2 * PI, ...calm }]]),
  ];
  M.twist = [
    // Over and round at once
    C(0.68, [[0, { ...calm, ...carry, ...up, ...long, flip: 0, yaw: 0, torso: [0.3, 0.4, 0] }], [0.35, { flip: 2.2, yaw: 1.6, armL: [0.9, 0, 0.3, 1.8], legL: [0.1, 0, -0.03, -0.25, -0.7], legR: [0.1, 0, 0.03, -0.3, -0.7], torso: [0.1, 0.5, 0] }, "l"], [0.86, { flip: 2 * PI, yaw: 2 * PI, torso: [0, 0, 0] }, "l"], [1, { flip: 2 * PI, yaw: 2 * PI, ...split, armL: [0.6, 0, -1.3, 0.3] }, "o"]]),
    // Leaning right over, legs scissoring
    C(0.62, [[0, { ...calm, ...carry, ...split, roll: 0, yaw: 0, armL: [1.4, 0, -1.2, 0.2] }], [0.42, { yaw: 3.2, roll: 1.25, torso: [-0.2, 0.3, 0], legL: [0.9, 0, -0.7, -0.1, -0.5], legR: [-0.9, 0, 0.7, -0.15, -0.6] }, "l"], [0.86, { yaw: 2 * PI, roll: 0 }, "l"], [1, { yaw: 2 * PI, ...split, ...calm }]]),
  ];
  // Sideways, no hands
  M.aerial = [
    C(0.56, [[0, { ...calm, ...carry, ...split, side: 0, armL: [2.6, 0, -0.6, 0.1] }], [0.84, { side: -2 * PI, legL: [0.15, 0, -0.95, -0.1, -0.5], legR: [0.15, 0, 0.95, -0.1, -0.5], armL: [0.8, 0, -1.4, 0.2] }, "l"], [1, { side: -2 * PI, ...split }, "o"]]),
    C(0.52, [[0, { ...calm, ...carry, ...tuck, side: 0, armL: [1.2, 0, -0.4, 0.9], torso: [-0.4, 0, 0] }], [0.86, { side: -2 * PI }, "l"], [1, { side: -2 * PI, ...split, ...calm }, "o"]]),
  ];
  M.flip.push(...M.back, ...M.twist, ...M.aerial);
  M.triple.push(
    // A double back, the second one laid out
    C(0.94, [[0, { ...calm, ...carry, ...up, ...long, flip: 0, torso: [0.4, 0, 0], head: [0.4, 0, 0] }], [0.14, { ...tuck, flip: 0.8, torso: [-0.6, 0, 0], armL: [1.2, 0, -0.3, 0.9] }, "i"], [0.52, { flip: 2 * PI + 0.4 }, "l"], [0.62, { ...long, torso: [0.25, 0, 0], armL: [1.6, 0, -1.4, 0.1], flip: 2 * PI + 1.6 }, "l"], [0.92, { flip: 4 * PI }, "l"], [1, { flip: 4 * PI, ...split, ...calm }]]),
    // Two turns inside one flip
    C(0.94, [[0, { ...calm, ...carry, ...up, ...long, flip: 0, yaw: 0, torso: [0.3, 0.5, 0] }], [0.2, { armL: [0.9, 0, 0.3, 1.9], legL: [0.05, 0, -0.02, -0.15, -0.8], legR: [0.05, 0, 0.02, -0.2, -0.8], flip: 0.9, yaw: 1.4 }, "i"], [0.86, { flip: 2 * PI, yaw: 4 * PI }, "l"], [1, { flip: 2 * PI, yaw: 4 * PI, ...split, ...calm, armL: [0.6, 0, -1.4, 0.3] }, "o"]]),
  );

  // ---- Off a wall: a step or two up it, or a kick away from it ----
  M.wallUp = [C(0.4, [[0, { ...calm, ...carry, pl: 0, tilt: 0.25, legL: [1.6, 0, -0.1, -1.5, 0.5], legR: [-0.2, 0, 0.1, -0.3, 0.4], armL: [2.5, 0, -0.2, 0.5] }], [0.36, { tilt: 0.32, legL: [0.05, 0, -0.1, -0.2, 0.5], legR: [1.7, 0, 0.1, -1.6, 0.5], armL: [1.2, 0, -0.4, 0.8] }], [0.74, { tilt: 0.12, legR: [0.2, 0, 0.1, -0.3, 0], legL: [1, 0, -0.1, -1.4, 0], armL: [2.9, 0, -0.2, 0.1] }], [1, { tilt: 0, ...split }]])];
  M.wallKick = [
    C(0.6, [[0, { ...calm, ...carry, flip: 0, pl: 0, legL: [1.5, 0, -0.2, -1.9, 0.5], legR: [1.4, 0, 0.2, -1.8, 0.5], armL: [1.6, 0, -0.5, 0.4], torso: [-0.2, 0, 0] }], [0.14, { ...long, legL: [0.7, 0, -0.1, -0.1, -0.3], legR: [0.6, 0, 0.1, -0.1, -0.3], torso: [0.35, 0, 0], head: [0.4, 0, 0], ...up, flip: 0.5 }], [0.4, { ...tuck, flip: 2.5, torso: [-0.3, 0, 0] }, "l"], [0.86, { flip: 2 * PI }, "l"], [1, { flip: 2 * PI, ...split, ...calm }]]),
  ];

  // ---- On the ground ----
  const plant = { armL: [2.95, 0, -0.12, 0.05], armR: [2.95, 0, 0.12, 0.05], wL: 0, wR: 0, d: [0.9, 0.2, 0.3] };
  // Back onto the hands and over
  M.dodge.back.push(C(0.5, [[0, { ...low, ...calm, ...plant, flip: 0, bob: -0.05, torso: [0.3, 0, 0], head: [0.5, 0, 0] }], [0.2, { ...long, flip: 1.3, bob: 0.1, torso: [0.4, 0, 0] }, "i"], [0.45, { flip: 3.2, bob: 0.28, legL: [-0.1, 0, -0.1, -0.1, -0.8], legR: [0.15, 0, 0.1, -0.1, -0.8] }, "l"], [0.8, { flip: 5.7, bob: 0.05, legL: [0.9, 0, -0.1, -0.4, 0.2], legR: [0.8, 0, 0.1, -0.4, 0.2], torso: [-0.2, 0, 0] }, "l"], [1, { flip: 2 * PI, bob: 0, pl: 1, ...low, torso: [-0.3, 0, 0], head: [0.1, 0, 0], armL: [0.4, 0, -0.7, 0.4], armR: [0.4, 0, 0.7, 0.4] }]]), M.back[0].dur ? { ...M.back[0], dur: 0.46 } : M.back[0]);
  M.dodge.side.push(C(0.46, [[0, { ...calm, ...split, ...carry, side: 0, bob: 0.12, armL: [1.4, 0, -1.3, 0.1] }], [0.82, { side: -2 * PI, bob: 0.2, legL: [0.1, 0, -1, -0.05, -0.6], legR: [0.1, 0, 1, -0.05, -0.6] }, "l"], [1, { side: -2 * PI, bob: 0, pl: 1, ...set, armL: [0.3, 0, -0.5, 0.5] }]]));
  // Hands down, heels over
  const spring = (dur) => C(dur, [[0, { ...low, ...calm, ...plant, flip: 0, bob: 0, torso: [-0.5, 0, 0], armL: [2.2, 0, -0.15, 0.1], armR: [2.2, 0, 0.15, 0.1] }], [0.3, { ...plant, flip: -2.3, bob: 0.02, legL: [-0.5, 0, -0.06, -0.1, -0.7], legR: [0.7, 0, 0.06, -0.15, -0.7], pl: 0, torso: [0, 0, 0], head: [0.4, 0, 0] }, "l"], [0.52, { flip: -3.7, bob: 0.26, ...long, torso: [0.35, 0, 0] }, "l"], [0.86, { flip: -2 * PI, bob: 0.05, legL: [0.6, 0, -0.1, -0.7, 0.2], legR: [0.45, 0, 0.1, -0.7, 0.2], armL: [2.2, 0, -0.6, 0.2], armR: [2.2, 0, 0.6, 0.2] }, "l"], [1, { flip: -2 * PI, bob: 0, pl: 1, ...set, torso: [-0.15, 0, 0], head: [0.05, 0, 0], armL: [0.4, 0, -0.7, 0.4], armR: [0.4, 0, 0.7, 0.4] }]]);
  M.dodge.ahead.push(spring(0.46)); M.tumble.push(spring(0.52));

  // ---- Balancing. st: the staff stands on the ground and everything else hangs from it. gR and gL slide the hands along it ----
  const TOP = { gR: 0.75, gL: 0.98 }, hand = (x, y, z, i) => ({ legL: [0.3 + x, 0, -0.12 - y, -0.25 - z, -0.7], legR: [-0.25 + z, 0, 0.12 + y, -0.9 + x, -0.7], roll: i * 0.035, tilt: i * 0.02 });
  const stand = { ...calm, st: 0, pl: 1, wL: 1, wR: 1, gR: 0, gL: 0, p: [0.02, 0.1, -0.42], d: [0, 1, 0.02], legL: [0.2, 0, -0.1, -0.4, 0.15], legR: [-0.1, 0, 0.14, -0.35, 0.3], flip: 0, roll: 0, tilt: 0 }, crouch = { ...low, torso: [-0.35, 0, 0], p: [0, 0.12, -0.44] };
  M.perch = [
    // A handstand on the end of it
    C(6.2, [[0, stand], [0.06, crouch], [0.1, { ...TOP, st: 0.25, pl: 0, flip: -0.5, d: [0, 0.8, 0.6], p: [0, -0.35, -0.95], legL: [0.4, 0, -0.1, -1.4, -0.4], legR: [-0.3, 0, 0.1, -0.7, -0.6], torso: [-0.2, 0, 0] }, "i"], [0.145, { st: 1, flip: -PI / 2, d: [0, 0, 1], p: [0, 0.42, -1.26], legL: [1.5, 0, -0.1, -1.9, -0.3], legR: [1.2, 0, 0.1, -1.7, -0.3], torso: [-0.1, 0, 0] }, "l"], [0.19, { flip: -2.5, d: [0, -0.6, 0.6], p: [0, 1.38, -0.86], legL: [1.2, 0, -0.1, -1.5, -0.5] }, "l"], [0.24, { flip: -PI, d: [0, -1, 0], p: [0, 1.66, -0.27], torso: [0.06, 0, 0], head: [0.6, 0, 0], ...hand(0, 0, 0, 1) }, "o"],
      [0.36, hand(0.15, 0.25, 0.1, -1)], [0.46, { ...hand(-0.1, 0.62, -0.15, 0.6), head: [0.6, 0.35, 0] }], [0.56, { ...hand(-0.55, 0.1, 0.35, -0.8), head: [0.55, -0.3, 0] }], [0.66, { ...hand(0.1, 0.05, 0.2, 0.5), head: [0.6, 0, 0] }], [0.74, { legL: [0.1, 0, -0.04, -0.05, -0.9], legR: [0.08, 0, 0.04, -0.05, -0.9], roll: 0, tilt: 0 }],
      [0.82, { legL: [1.2, 0, -0.1, -1.5, -0.5], legR: [1.2, 0, 0.1, -1.7, -0.3] }], [0.88, { flip: -PI / 2, d: [0, 0, 1], p: [0, 0.42, -1.26], torso: [-0.1, 0, 0], head: [0, 0, 0] }, "i"], [0.93, { st: 0, flip: 0, gR: 0, gL: 0, d: [0, 1, 0.1], p: [0, 0.12, -0.44], pl: 1, ...low, torso: [-0.35, 0, 0] }, "l"], [1, stand]], { perch: true }),
    // Cross-legged on top, hands on knees
    (() => { const sit = { legL: [PI, -0.42, -1.62, -2.42, 0.2], legR: [PI, 0.42, 1.82, -2.42, 0.2] }, rest = { armL: [0.42, 0, -0.62, 0.42], armR: [0.42, 0, 0.62, 0.42] }, on = { st: 1, p: [0, -1.36, 0.02], d: [0, 1, 0], wL: 0, wR: 0 };
      return C(7.4, [[0, stand], [0.05, crouch], [0.1, { ...TOP, st: 0.6, pl: 0, ...tuck, p: [0, -1, -0.34], torso: [-0.5, 0, 0], bob: 0.2 }, "o"], [0.145, { ...on, ...tuck, bob: 0.14, gR: 0, gL: 0, armL: [1, 0, -1.3, 0.2], armR: [1, 0, 1.3, 0.2], torso: [-0.1, 0, 0] }], [0.18, { ...sit, bob: 0, roll: 0.09, torso: [-0.05, 0, -0.1], armL: [0.6, 0, -1.7, 0.1], armR: [0.4, 0, 1.2, 0.2] }], [0.215, { roll: -0.07, torso: [-0.05, 0, 0.1], armL: [0.4, 0, -1.2, 0.2], armR: [0.6, 0, 1.7, 0.1] }], [0.27, { roll: 0, torso: [0.03, 0, 0], ...rest, head: [-0.12, 0, 0] }],
        [0.4, { torso: [0.08, 0, 0], roll: 0.025, head: [-0.06, 0, 0] }], [0.53, { torso: [0.01, 0, 0], roll: -0.025, head: [-0.14, 0, 0] }], [0.66, { torso: [0.08, 0, 0], roll: 0.02, head: [-0.06, 0, 0] }], [0.76, { torso: [0, 0, 0], roll: 0, head: [0.1, 0.5, 0] }], [0.82, { head: [0, 0, 0], armL: [2.9, 0, -0.4, 0.1], armR: [2.9, 0, 0.4, 0.1], torso: [0.2, 0, 0] }],
        // And off it backward
        [0.85, { ...tuck, st: 0, flip: 0.7, bob: 1.62, wR: 1, p: [0.36, 0.3, -0.06], d: [0.3, 0.9, 0.1], armL: [1.2, 0, -0.3, 0.9], torso: [-0.3, 0, 0] }, "o"], [0.93, { flip: 5.4, bob: 0.62 }, "l"], [0.96, { flip: 2 * PI, bob: 0, pl: 1, ...low, torso: [-0.3, 0, 0], armL: [0.5, 0, -1, 0.3] }, "o"], [1, { flip: 2 * PI, ...calm, legL: [0.2, 0, -0.1, -0.4, 0.15], legR: [-0.1, 0, 0.14, -0.35, 0.3] }]], { perch: true }); })(),
  ];
})();

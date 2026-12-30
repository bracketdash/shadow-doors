// The numbers to tune first: levels, doors, and what waits behind each one.
"use strict";
// Goes up with every change, and shows on the title screen
G.VERSION = "1.11.0"; document.getElementById("version").textContent = `Version ${G.VERSION}`;
(() => {
  // The story ends at about level 12. Past that it's all for fun: each level multiplies what you had, until nothing can stand up to you
  G.LEVELS = 99; const STORY = 12, past = (lv, k) => Math.pow(k, Math.max(0, lv - STORY)), upTo = (lv) => Math.min(lv, STORY);
  G.need = (lv) => Math.round(60 * Math.pow(upTo(lv), 1.35) * past(lv, 1.02)); // EXP to get from this level to the next
  G.maxHp = (lv) => Math.round((100 + (upTo(lv) - 1) * 14) * past(lv, 1.035));
  G.power = (lv) => (1 + (upTo(lv) - 1) * 0.11) * past(lv, 1.045);
  // How much of a hit you take. Shades take the same number of hits to beat either way
  G.hurts = { relaxed: 0.5, normal: 1.4, hard: 2.2 };
  // Every door is open from the start and can be shut in any order. Shades get tougher as more are shut.
  // rooms: each is a list of waves, and each wave a list of shades
  G.DOORS = [
    ["meadow", "Meadow Door", -130, 190, [[["shade", "shade", "imp"], ["shade", "shade", "imp", "bomber"]], [["imp", "imp", "imp", "bomber", "shade"], ["shade", "shade", "shade", "imp", "imp"]]]],
    ["hill", "Hill Door", -230, 380, [[["imp", "imp", "imp", "imp", "imp"], ["imp", "imp", "shade", "shade", "shade"]], [["shade", "shade", "wisp", "imp"], ["imp", "bomber", "imp", "caster", "shade", "shade"], ["brute", "imp", "imp"]]]],
    ["wood", "Wood Door", 250, 130, [[["caster", "shade", "shade", "shade"], ["wisp", "wisp", "imp", "bomber", "imp"]], [["guard", "imp", "imp", "shade"], ["guard", "shade", "shade", "caster"], ["guard", "guard", "shade", "imp", "imp"]]]],
    ["mesa", "Mesa Door", -330, 120, [[["guard", "shade", "shade", "imp"], ["roller", "guard", "imp", "imp", "imp"]], [["lancer", "shade", "shade", "shade", "caster"], ["brute", "bomber", "bomber", "imp"], ["brute", "guard", "shade", "shade"]]]],
    ["pine", "Pine Door", 200, -220, [[["shade", "shade", "guard", "imp", "imp"], ["brute", "caster", "lancer", "imp"]], [["imp", "imp", "bomber", "imp", "bomber", "imp", "guard"], ["brute", "guard", "caster", "shade", "shade"], ["brute", "brute", "shade", "shade"]]]],
    ["glass", "Glass Door", 560, -430, [[["prism", "prism", "imp", "imp"], ["dancer", "prism", "shade", "caster"]], [["prism", "prism", "bomber", "bomber"], ["lancer", "guard", "dancer", "prism"], ["brute", "prism", "prism"]]]],
    ["cap", "Cap Door", 640, 380, [[["spore", "spore", "wisp", "imp"], ["roller", "spore", "bomber", "bomber"]], [["spore", "spore", "spore", "imp", "imp"], ["roller", "roller", "spore", "wisp"], ["brute", "spore", "spore", "bomber"]]]],
    ["tide", "Tide Door", 410, 640, [[["hound", "hound", "hound", "imp"], ["hound", "hound", "caster", "shade"]], [["hound", "hound", "hound", "hound"], ["chanter", "shade", "shade", "guard"], ["brute", "hound", "hound", "caster"]]]],
    ["bone", "Bone Door", -860, 170, [[["husk", "husk", "imp", "imp"], ["hound", "hound", "husk", "lancer"]], [["reaper", "husk", "imp", "imp"], ["roller", "roller", "husk", "husk"], ["reaper", "husk", "husk", "hound"]]]],
    ["petal", "Petal Door", -470, 700, [[["bramble", "bramble", "wisp", "imp"], ["chanter", "dancer", "bramble", "shade"]], [["bramble", "bramble", "wisp", "wisp", "bomber"], ["reaper", "bramble", "dancer"], ["chanter", "brute", "bramble", "bramble"]]]],
    ["frost", "Frost Door", -220, -840, [[["snowman", "snowman", "imp", "imp"], ["hound", "hound", "hound", "snowman"]], [["snowman", "snowman", "wisp", "wisp"], ["chanter", "guard", "snowman", "hound"]], [["reaper", "snowman", "snowman", "imp"], ["colossus", "snowman", "imp", "imp"]]]],
    ["ash", "Ember Door", -70, 870, [[["magma", "bomber", "bomber", "imp"], ["reaper", "magma", "bomber", "shade"]], [["magma", "magma", "hound", "hound"], ["chanter", "magma", "bomber", "bomber"]], [["reaper", "magma", "lancer", "imp"], ["colossus", "magma", "hound", "chanter"]]]],
  ].map(([id, name, x, z, rooms], i) => ({ id, name, x, z, rooms, i, state: "open", found: true }));
  G.FINAL = { x: 0, z: -60, r: 33 };
  // The last door stands at the back of that ring. It opens when the other twelve are shut, and the Doorwright waits in its last room
  G.LAST = { id: "first", name: "The First Door", x: G.FINAL.x, z: G.FINAL.z - 14, i: 12, final: true, found: true, get state() { return G.story.final; }, rooms: [[["hound", "hound", "lancer", "imp", "imp"], ["reaper", "dancer", "bomber", "bomber"]], [["guard", "roller", "wisp", "wisp"], ["chanter", "dancer", "dancer", "shade"], ["brute", "reaper", "hound", "hound"]], [["reaper", "reaper", "caster", "imp"], ["colossus", "lancer", "bomber", "bomber"]], [["boss"]]] };
// Old fighting rings: level ground, columns and walls. You start in the first, and the others have a rift in the middle
  G.RUINS = [{ name: "The Old Ring", x: -40, z: 310 }, { name: "Fern Ring", x: 385, z: -60 }, { name: "Salt Ring", x: 190, z: 490 }, { name: "Sand Ring", x: -760, z: 70 }, { name: "Blossom Ring", x: -560, z: 610 }, { name: "Ash Ring", x: 40, z: 800 }];
  // Villages. Each one hides indoors until the door that troubles it is shut
  G.TOWNS = [
    { id: "lanternford", name: "Lanternford", x: 62, z: 330, r: 27, b: 60, door: "meadow" },
    { id: "pinehollow", name: "Pinehollow", x: 235, z: -62, r: 25, b: 56, door: "wood" },
    { id: "redwell", name: "Redwell", x: -530, z: 235, r: 25, b: 62, door: "mesa" },
    { id: "gullhaven", name: "Gullhaven", x: 300, z: 585, r: 25, b: 58, door: "tide" },
  ];
  // Lands with a look of their own. ground, grass (0 to 1), the color of a shade's edge, and who's about
  G.REGIONS = [
    { id: "glass", name: "The Glass Fields", x: 570, z: -430, r: 330, ground: 0x7d78a6, ground2: 0xa79fce, grass: 0.12, rim: 0x9ff0ff, packs: [["prism", "imp", "imp"], ["prism", "prism", "dancer"], ["reaper", "prism", "imp"], ["prism", "prism", "prism"], ["lancer", "dancer", "prism"]] },
    { id: "caps", name: "The Cap Wood", x: 650, z: 390, r: 330, ground: 0x3f7a62, ground2: 0x5f9a58, grass: 0.95, rim: 0x8affc4, packs: [["spore", "spore", "imp"], ["roller", "spore", "wisp"], ["spore", "spore", "spore", "bomber"], ["chanter", "spore", "spore"], ["bomber", "bomber", "wisp", "spore"]] },
    { id: "dunes", name: "The Bone Dunes", x: -770, z: 70, r: 340, ground: 0xe3bd72, ground2: 0xd29a55, grass: 0, rim: 0xffd27a, packs: [["husk", "imp", "imp"], ["husk", "husk", "roller"], ["husk", "husk", "husk"], ["hound", "hound", "husk"], ["reaper", "husk", "imp"]] },
    { id: "bloom", name: "The Blossom Hills", x: -560, z: 600, r: 330, ground: 0x9cbf62, ground2: 0xc7cf7a, grass: 1, rim: 0xffa8d0, packs: [["bramble", "imp", "imp"], ["dancer", "bramble", "wisp"], ["bramble", "bramble", "bramble"], ["chanter", "bramble", "dancer"], ["hound", "hound", "bramble"]] },
    { id: "ash", name: "The Ash Coast", x: 40, z: 810, r: 290, ground: 0x3b3640, ground2: 0x5a4b4d, grass: 0, rim: 0xff7a3a, packs: [["magma", "imp", "imp"], ["magma", "bomber", "bomber"], ["magma", "magma"], ["reaper", "magma", "bomber"], ["colossus", "imp", "imp"]] },
    { id: "ice", name: "The White Shelf", x: -130, z: -800, r: 340, ground: 0xe4f2fa, ground2: 0xb9d9ea, grass: 0, rim: 0xc6efff, packs: [["snowman", "imp", "imp"], ["snowman", "snowman", "wisp"], ["snowman", "snowman", "snowman"], ["hound", "hound", "snowman", "imp"], ["reaper", "snowman"]] },
  ];
  // Where the great thing to climb stands in each: level ground, no trees
  for (const [id, dx, dz, r, b] of [["caps", -60, -70, 18, 40], ["glass", 70, 90, 16, 38], ["ash", 110, -40, 14, 34], ["bloom", -80, 60, 16, 38], ["dunes", 90, -114, 36, 60], ["ice", 60, 90, 18, 40]]) { const q = G.REGIONS.find((v) => v.id === id); q.spot = { x: q.x + dx, z: q.z + dz, r, b }; }
  // Ancient ruins, each a kind from sites.js: [x, z, kind]. SIZES is how much level ground each kind needs
  const SIZES = { hall: 19, aqueduct: 24, pyramid: 16, rooms: 18, temple: 17, theater: 20, needles: 13, gate: 17 };
  G.SITES = [[-60, 90, "temple"], [-260, -150, "needles"], [330, 40, "hall"], [-420, 40, "aqueduct"], [300, 400, "rooms"], [720, 200, "pyramid"], [-640, -110, "gate"], [200, 720, "hall"], [-60, -640, "temple"], [308, -140, "aqueduct"], [-446, -124, "theater"], [521, -556, "pyramid"], [-232, 216, "rooms"], [493, -69, "gate"], [-213, -2, "theater"], [-818, 566, "hall"], [-76, 471, "aqueduct"], [-561, 423, "temple"], [-184, 581, "needles"], [-653, 249, "pyramid"], [527, 137, "rooms"], [-39, 659, "gate"], [808, 432, "needles"], [-293, -801, "hall"], [-253, 764, "theater"], [691, -166, "temple"], [256, 853, "rooms"], [822, -43, "aqueduct"]].map(([x, z, kind]) => ({ x, z, kind, r: SIZES[kind], b: SIZES[kind] + 22, site: true }));
  G.regionAt = (x, z) => G.REGIONS.find((r) => Math.hypot(x - r.x, z - r.z) < r.r * 0.86);
  G.START = { x: -34, z: 322 };
})();

// The numbers to tune first: levels, doors, and what waits behind each one.
"use strict";
// Goes up with every change, and shows on the title screen
G.VERSION = "1.18.1"; document.getElementById("version").textContent = `Version ${G.VERSION}`;
(() => {
  // The story ends at about level 12. Past that it's all for fun: each level multiplies what you had, until nothing can stand up to you
  G.LEVELS = 99; const STORY = 12, past = (lv, k) => Math.pow(k, Math.max(0, lv - STORY)), upTo = (lv) => Math.min(lv, STORY);
  G.need = (lv) => Math.round(60 * Math.pow(upTo(lv), 1.35) * past(lv, 1.02)); // EXP to get from this level to the next
  G.maxHp = (lv) => Math.round((100 + (upTo(lv) - 1) * 14) * past(lv, 1.035));
  G.power = (lv) => (1 + (upTo(lv) - 1) * 0.11) * past(lv, 1.045);
  // How many times a click of the stick makes a sprint faster
  G.sprints = (lv) => 3 + Math.floor(lv / 5);
  // How much of a hit you take. Shades take the same number of hits to beat either way
  G.hurts = { relaxed: 0.5, normal: 1.4, hard: 2.2 };
  // Five doors open on the first night, and the rest in three more waves (WAVES, further down). Open doors can be shut in any order. Shades get tougher as more are shut.
  // rooms: each is a list of waves, and each wave a list of shades
  G.DOORS = [
    ["meadow", "Meadow Door", -130, 190, [[["shade", "shade", "imp"], ["shade", "shade", "imp", "bomber"]], [["imp", "imp", "imp", "bomber", "shade"], ["shade", "shade", "shade", "imp", "imp"]]]],
    ["hill", "Hill Door", -230, 380, [[["imp", "imp", "imp", "imp", "imp"], ["imp", "imp", "shade", "shade", "shade"]], [["shade", "shade", "wisp", "imp"], ["imp", "bomber", "imp", "caster", "shade", "shade"], ["brute", "imp", "imp"]]]],
    ["wood", "Wood Door", 250, 130, [[["caster", "shade", "shade", "shade"], ["wisp", "wisp", "imp", "bomber", "imp"]], [["guard", "imp", "imp", "shade"], ["guard", "shade", "shade", "caster"], ["guard", "guard", "shade", "imp", "imp"]]]],
    ["mesa", "Mesa Door", -330, 120, [[["guard", "shade", "shade", "imp"], ["roller", "guard", "imp", "imp", "imp"]], [["lancer", "shade", "shade", "shade", "caster"], ["brute", "bomber", "bomber", "imp"], ["brute", "lurk", "shade", "shade"]]]],
    ["pine", "Pine Door", 200, -220, [[["lurk", "lurk", "guard", "imp", "imp"], ["brute", "caster", "lancer", "imp"]], [["imp", "imp", "bomber", "imp", "bomber", "imp", "guard"], ["brute", "guard", "drummer", "shade", "shade"], ["brute", "brute", "lurk", "shade"]]]],
    ["glass", "Glass Door", 560, -430, [[["prism", "prism", "imp", "imp"], ["dancer", "prism", "shade", "caster"]], [["prism", "prism", "bomber", "bomber"], ["lancer", "knight", "dancer", "prism"], ["brute", "prism", "prism"]]]],
    ["cap", "Cap Door", 640, 380, [[["spore", "spore", "wisp", "imp"], ["roller", "spore", "bomber", "bomber"]], [["spore", "spore", "spore", "imp", "imp"], ["roller", "roller", "spore", "wisp"], ["brute", "spore", "spore", "bomber"]]]],
    ["tide", "Tide Door", 410, 640, [[["hound", "hound", "hound", "imp"], ["hound", "hound", "caster", "lurk"]], [["hound", "hound", "hound", "hound"], ["drummer", "lurk", "lurk", "guard"], ["brute", "hound", "hound", "caster"]]]],
    ["bone", "Bone Door", -860, 170, [[["husk", "husk", "imp", "imp"], ["hound", "hound", "husk", "drummer"]], [["reaper", "husk", "imp", "imp"], ["roller", "roller", "husk", "husk"], ["reaper", "husk", "husk", "hound"]]]],
    ["petal", "Petal Door", -470, 700, [[["bramble", "bramble", "wisp", "imp"], ["chanter", "dancer", "bramble", "shade"]], [["bramble", "bramble", "wisp", "wisp", "bomber"], ["knight", "bramble", "dancer"], ["chanter", "brute", "bramble", "bramble"]]]],
    ["frost", "Frost Door", -220, -840, [[["snowman", "snowman", "imp", "imp"], ["hound", "hound", "hound", "snowman"]], [["snowman", "snowman", "wisp", "wisp"], ["chanter", "knight", "snowman", "hound"]], [["reaper", "snowman", "snowman", "imp"], ["colossus", "snowman", "imp", "imp"]]]],
    ["ash", "Ember Door", -70, 870, [[["magma", "bomber", "bomber", "imp"], ["reaper", "magma", "bomber", "shade"]], [["magma", "magma", "hound", "hound"], ["drummer", "magma", "bomber", "bomber"]], [["reaper", "magma", "lancer", "imp"], ["colossus", "magma", "hound", "chanter"]]]],
    ["storm", "Thunder Door", -935, -690, [[["thunder", "imp", "imp", "shade"], ["lancer", "thunder", "bomber", "bomber"]], [["thunder", "thunder", "imp", "imp"], ["knight", "guard", "thunder", "drummer"], ["colossus", "thunder", "imp"]]]],
    ["fen", "Fen Door", 1120, 70, [[["bogling", "bogling", "wisp", "imp"], ["chanter", "bogling", "lurk", "lurk"]], [["bogling", "bogling", "bogling", "imp"], ["reaper", "bogling", "wisp", "wisp"], ["brute", "bogling", "bogling", "caster"]]]],
    ["amber", "Amber Door", 690, 1005, [[["stag", "hound", "hound", "imp"], ["stag", "dancer", "lurk", "shade"]], [["stag", "stag", "imp", "imp"], ["lancer", "lancer", "stag", "bomber"], ["knight", "stag", "stag", "hound"]]]],
    ["spring", "Geyser Door", 905, -885, [[["geyser", "geyser", "imp", "imp"], ["roller", "geyser", "drummer", "shade"]], [["geyser", "geyser", "hound", "hound"], ["reaper", "geyser", "dancer", "imp"], ["colossus", "geyser", "geyser", "bomber"]]]],
  ].map(([id, name, x, z, rooms], i) => ({ id, name, x, z, rooms, i }));
  // When each door opens (wave), what the land around it is called, and whether it's loud: a loud door throws its dark into the sky for anyone to see. A quiet one has to be found.
  // state is "dormant" (an empty stone frame), "open" or "sealed". found: Rowan knows where it is
  const WAVES = { meadow: [0, "The Meadows", 1], hill: [0, "The Low Hills"], wood: [0, "The East Woods"], mesa: [0, "The Red Mesas", 1], tide: [0, "The South Shore"], pine: [1, "The North Pines"], glass: [1, "The Glass Fields", 1], petal: [1, "The Blossom Hills"], cap: [2, "The Cap Wood"], bone: [2, "The Bone Dunes"], frost: [2, "The White Shelf"], storm: [2, "The Thunder Fells", 1], ash: [3, "The Ash Coast", 1], fen: [3, "The Drowned Fen"], amber: [3, "The Amber Wood"], spring: [3, "The Steaming Flats"] };
  for (const d of G.DOORS) { const [wave, land, loud] = WAVES[d.id]; Object.assign(d, { wave, land, loud: !!loud, state: wave ? "dormant" : "open", found: !!loud }); }
  G.FINAL = { x: 0, z: -60, r: 33 };
  // The last door stands at the back of that ring. It opens when all the others are shut, and the Doorwright waits in its last room
  G.LAST = { id: "first", name: "The First Door", x: G.FINAL.x, z: G.FINAL.z - 14, i: G.DOORS.length, final: true, found: true, get state() { return G.story.final; }, rooms: [[["hound", "hound", "lancer", "imp", "imp"], ["reaper", "dancer", "bomber", "bomber"]], [["knight", "roller", "wisp", "wisp"], ["drummer", "dancer", "dancer", "lurk"], ["brute", "reaper", "hound", "hound"]], [["reaper", "reaper", "caster", "imp"], ["colossus", "lancer", "bomber", "bomber"]], [["boss"]]] };
// Old fighting rings: level ground, columns and walls. You start in the first, and the others have a rift in the middle
  G.RUINS = [{ name: "The Old Ring", x: -40, z: 310 }, { name: "Fern Ring", x: 385, z: -60 }, { name: "Salt Ring", x: 190, z: 490 }, { name: "Sand Ring", x: -760, z: 70 }, { name: "Blossom Ring", x: -560, z: 610 }, { name: "Ash Ring", x: 40, z: 800 }, { name: "Thunder Ring", x: -800, z: -560 }, { name: "Mire Ring", x: 985, z: -75 }, { name: "Amber Ring", x: 555, z: 880 }, { name: "Steam Ring", x: 770, z: -755 }];
  // Villages. Each one hides indoors until the door that troubles it is shut
  G.TOWNS = [
    { id: "lanternford", name: "Lanternford", x: 62, z: 330, r: 27, b: 60, door: "meadow" },
    { id: "pinehollow", name: "Pinehollow", x: 235, z: -62, r: 25, b: 56, door: "wood" },
    { id: "redwell", name: "Redwell", x: -530, z: 235, r: 25, b: 62, door: "mesa" },
    { id: "gullhaven", name: "Gullhaven", x: 300, z: 585, r: 25, b: 58, door: "tide" },
    { id: "cairnhold", name: "Cairnhold", x: -880, z: -455, r: 26, b: 62, door: "storm" },
  ];
  // Lands with a look of their own. ground, grass (0 to 1), the color of a shade's edge, and who's about
  G.REGIONS = [
    { id: "glass", name: "The Glass Fields", x: 570, z: -430, r: 330, ground: 0x7d78a6, ground2: 0xa79fce, grass: 0.12, rim: 0x9ff0ff, packs: [["prism", "imp", "imp"], ["prism", "prism", "dancer"], ["reaper", "prism", "imp"], ["prism", "prism", "prism"], ["knight", "lurk", "prism"]] },
    { id: "caps", name: "The Cap Wood", x: 650, z: 390, r: 330, ground: 0x3f7a62, ground2: 0x5f9a58, grass: 0.95, rim: 0x8affc4, packs: [["spore", "spore", "imp"], ["roller", "spore", "wisp"], ["spore", "spore", "spore", "bomber"], ["drummer", "spore", "spore"], ["bomber", "bomber", "wisp", "spore"]] },
    { id: "dunes", name: "The Bone Dunes", x: -770, z: 70, r: 340, ground: 0xe3bd72, ground2: 0xd29a55, grass: 0, rim: 0xffd27a, packs: [["husk", "imp", "imp"], ["husk", "husk", "roller"], ["husk", "husk", "husk"], ["hound", "hound", "husk"], ["reaper", "husk", "imp"], ["lurk", "lurk", "husk"]] },
    { id: "bloom", name: "The Blossom Hills", x: -560, z: 600, r: 330, ground: 0x9cbf62, ground2: 0xc7cf7a, grass: 1, rim: 0xffa8d0, packs: [["bramble", "imp", "imp"], ["dancer", "bramble", "wisp"], ["bramble", "bramble", "bramble"], ["chanter", "bramble", "dancer"], ["hound", "hound", "bramble"], ["knight", "bramble"]] },
    { id: "ash", name: "The Ash Coast", x: 40, z: 810, r: 290, ground: 0x3b3640, ground2: 0x5a4b4d, grass: 0, rim: 0xff7a3a, packs: [["magma", "imp", "imp"], ["magma", "bomber", "bomber"], ["magma", "magma"], ["reaper", "magma", "bomber"], ["colossus", "imp", "imp"], ["drummer", "magma", "imp", "imp"]] },
    { id: "ice", name: "The White Shelf", x: -130, z: -800, r: 340, ground: 0xe4f2fa, ground2: 0xb9d9ea, grass: 0, rim: 0xc6efff, packs: [["snowman", "imp", "imp"], ["snowman", "snowman", "wisp"], ["snowman", "snowman", "snowman"], ["hound", "hound", "snowman", "imp"], ["reaper", "snowman"], ["knight", "snowman"]] },
    { id: "storm", name: "The Thunder Fells", x: -900, z: -640, r: 330, ground: 0x5b6650, ground2: 0x80707c, grass: 0.62, rim: 0x9fc4ff, packs: [["thunder", "imp", "imp"], ["thunder", "shade", "shade"], ["thunder", "thunder", "imp"], ["lancer", "knight", "thunder"], ["colossus", "imp", "imp"]] },
    { id: "fen", name: "The Drowned Fen", x: 1080, z: 20, r: 320, ground: 0x4a5636, ground2: 0x6b6b42, grass: 0.8, rim: 0xb8ff8a, packs: [["bogling", "imp", "imp"], ["bogling", "wisp", "wisp"], ["bogling", "bogling", "shade"], ["chanter", "bogling", "bogling"], ["lurk", "lurk", "bogling"], ["reaper", "bogling", "wisp"]] },
    { id: "amber", name: "The Amber Wood", x: 640, z: 960, r: 300, ground: 0x9c7a3a, ground2: 0xb8823c, grass: 0.9, rim: 0xffc24a, packs: [["stag", "imp", "imp"], ["hound", "hound", "stag"], ["stag", "stag"], ["dancer", "stag", "shade"], ["lancer", "stag", "hound"], ["drummer", "stag", "hound"]] },
    { id: "spring", name: "The Steaming Flats", x: 860, z: -840, r: 300, ground: 0xb9b39c, ground2: 0xc9925c, grass: 0.06, rim: 0x8ff0e4, packs: [["geyser", "imp", "imp"], ["geyser", "geyser", "shade"], ["geyser", "roller", "imp"], ["geyser", "geyser", "geyser"], ["reaper", "geyser", "geyser"]] },
  ];
  // Where the great thing to climb stands in each: level ground, no trees
  for (const [id, dx, dz, r, b] of [["caps", -60, -70, 18, 40], ["glass", 70, 90, 16, 38], ["ash", 110, -40, 14, 34], ["bloom", -80, 60, 16, 38], ["dunes", 90, -114, 36, 60], ["ice", 60, 90, 18, 40], ["storm", 90, -100, 18, 42], ["fen", 70, -115, 17, 36], ["amber", 85, -100, 17, 40], ["spring", -70, -90, 19, 42]]) { const q = G.REGIONS.find((v) => v.id === id); q.spot = { x: q.x + dx, z: q.z + dz, r, b }; }
  // Ancient ruins, each a kind from sites.js: [x, z, kind]. SIZES is how much level ground each kind needs
  const SIZES = { hall: 19, aqueduct: 24, pyramid: 16, rooms: 18, temple: 17, theater: 20, needles: 13, gate: 17, barrow: 18, henge: 15 };
  G.SITES = [[-60, 90, "temple"], [-260, -150, "needles"], [330, 40, "hall"], [-420, 40, "aqueduct"], [300, 400, "rooms"], [720, 200, "pyramid"], [-640, -110, "gate"], [200, 720, "hall"], [-60, -640, "temple"], [308, -140, "aqueduct"], [-446, -124, "theater"], [521, -556, "pyramid"], [-232, 216, "rooms"], [493, -69, "gate"], [-213, -2, "theater"], [-818, 566, "hall"], [-76, 471, "aqueduct"], [-561, 423, "temple"], [-184, 581, "needles"], [-653, 249, "pyramid"], [527, 137, "rooms"], [-39, 659, "gate"], [808, 432, "needles"], [-293, -801, "hall"], [-253, 764, "theater"], [691, -166, "temple"], [256, 853, "rooms"], [822, -43, "aqueduct"],
    [-690, -655, "barrow"], [700, -640, "barrow"], [-960, 345, "barrow"], [520, 1005, "barrow"], [-1010, -545, "henge"], [1010, 160, "henge"], [-745, 420, "henge"], [150, 1000, "henge"], [60, -930, "henge"], [-1045, -760, "rooms"], [960, -760, "aqueduct"], [1165, -190, "hall"], [440, 1090, "needles"], [-430, 940, "theater"], [800, 1010, "gate"], [640, -930, "temple"], [-960, -160, "pyramid"], [-620, -400, "hall"], [810, 900, "pyramid"]].map(([x, z, kind]) => ({ x, z, kind, r: SIZES[kind], b: SIZES[kind] + 22, site: true }));
  G.regionAt = (x, z) => G.REGIONS.find((r) => Math.hypot(x - r.x, z - r.z) < r.r * 0.86);
  G.START = { x: -34, z: 322 };
})();

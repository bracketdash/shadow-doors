// The combos: what each is called, how it's done, and the level it turns up at. You find one by doing it. The menu only shows how once you have.
"use strict";
(() => {
  const C = (G.combos = { known: new Set() });
  // id, name, level, buttons, what it does, and a hint for one not found yet
  C.list = [
    ["staff", "Staff combo", 1, ["X", "X", "X", "X"], "The last hit sends them flying. It gets longer as you level up", "Keep pressing {x}"],
    ["dash", "Running strike", 1, ["Run", "X"], "Closes the gap. It works out of a dodge too", "Attack while you're moving fast"],
    ["air", "Air combo", 1, ["Y", "X", "X"], "Holds both of you up there, then smashes them down", "Attack off the ground"],
    ["plunge", "Drop strike", 1, ["Above them", "X"], "Down onto their heads", "Attack from higher up"],
    ["rising", "Rising strike", 1, ["Below them", "X"], "Up to one that's in the air", "Attack one that's over your head"],
    ["slam", "Ground slam", 1, ["Y", "A"], "Straight down. The further you drop, the harder and wider it hits. Keep the button down to charge it first", "{a} does something else in the air"],
    ["swoop", "Swoop", 1, ["Glide over them", "A"], "Folds the glider and drops on them from far off", "Find a pack from the air, then {a}"],
    ["launch", "Launcher", 2, ["Hold X"], "Up they go, and you go with them", "Don't let go of {x}"],
    ["bat", "Batter up", 2, ["Near a rock or crystal", "X"], "Hits it at whoever's further off", "Some things on the ground can be hit at them"],
    ["behind", "About face", 2, ["Back to them", "X"], "Hits the one behind you without turning first", "Let one get behind you"],
    ["crowd", "Clear the room", 3, ["X", "X", "wait", "X"], "Everything round you", "Stop for a moment in the middle of a combo"],
    ["counter", "Shadow step", 3, ["Late B", "X"], "After a perfect dodge, you're behind them", "Attack right after a perfect dodge"],
    ["wall", "Off the wall", 3, ["Near a wall", "X"], "Up it, off it, and onto them", "Fight close to a wall"],
    ["smash", "Skyfall", 4, ["Y", "hold X"], "Ends an air combo when you say so", "Hold {x} up in the air"],
    ["between", "Both ways", 4, ["Between two", "X"], "One end of the staff for each", "Get one on each side"],
    ["pole", "Maypole", 4, ["Near a pillar", "X"], "Swings round it, feet first", "Fight close to a pillar or a trunk"],
    ["whirl", "Whirlwind", 5, ["X", "X", "A"], "A long spin that you can steer through them", "End a combo with the other button"],
    ["dive", "Falling star", 5, ["Y", "Y", "X"], "Dives at one from far off", "Attack out of a double jump"],
    ["leap", "Long leap", 6, ["Far off", "X"], "Clears the distance in one bound", "Attack from a long way away"],
    ["meteor", "Meteor", 6, ["Y", "Y", "A"], "A slam with twice the reach", "Slam from as high as you can get"],
    ["crescent", "Crescent", 7, ["X", "X", "hold X"], "Throws the swing itself across the field", "Hold the last hit of a combo"],
    ["big", "Giant killer", 7, ["Near a big one", "X"], "Up its front and over its head", "Fight something much taller than you"],
    ["rush", "Hundred steps", 8, ["B", "hold X"], "Strikes one after another from behind, up to five", "Hold {x} out of a dodge"],
    ["comet", "Comet", 9, ["Sprint", "hold X"], "Straight through everyone in the way", "Hold {x} at a full sprint"],
  ].map(([id, name, lv, keys, text, hint]) => ({ id, name, lv, keys, text, hint }));
  const by = Object.fromEntries(C.list.map((c) => [c.id, c]));
  C.can = (id) => !by[id] || G.player.lv >= by[id].lv;
  C.open = () => C.list.filter((c) => C.can(c.id) && !C.known.has(c.id)).length;
  C.did = (id) => { const c = by[id]; if (!c || C.known.has(id) || !C.can(id) || G.space.door?.tutorial) return; C.known.add(id); G.audio.play("find"); G.hud.found(c); if (!G.space.door?.practice) G.player.learn(6 + c.lv * 3); };
  C.load = (l = []) => { C.known = new Set(l.filter((id) => by[id])); };
  C.saved = () => [...C.known];
})();

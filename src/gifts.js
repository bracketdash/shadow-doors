// What Rowan can't do at first, and when he learns it: the slam and the big third jump come with levels, and the glider and its engine come out of the story.
"use strict";
(() => {
  const P = G.player, X = (G.gifts = { all: false }); // all: everything, for the tests
  X.SLAM = 3; X.TRIPLE = 5;
  const sealed = () => G.DOORS.filter((d) => d.state === "sealed").length, WHEN = { slam: () => P.lv >= X.SLAM, triple: () => P.lv >= X.TRIPLE, glider: () => sealed() > 0, engine: () => G.story.visits > 0 || G.story.final !== "hidden" };
  // The gauntlet has all of it, and the first lesson none
  X.has = (id) => { const d = G.space?.door; return X.all || (d?.tutorial ? false : !!d?.practice || WHEN[id]()); };
  X.LIST = {
    slam: ["Ground slam", "Straight down out of the air. The higher you are, the harder it hits. Hold it to charge", ["Y", "A"]],
    triple: ["Triple jump", "Keep running and jump again just as you land. The third one goes right up", ["Y", "Y", "Y"]],
    glider: ["Glider", "It sinks slowly. Pull back to climb, for as long as your speed lasts, and dip the nose to get it back", ["Y", "B"]],
    engine: ["Powered glider", "It flies now, and climbs for as long as you like. Sprint makes it go faster", ["Y", "B"]],
  };
  X.tell = (id) => { G.audio.play("full"); G.hud.gift(...X.LIST[id]); };
  // After a level or two
  X.rose = (was) => { for (const [id, lv] of [["slam", X.SLAM], ["triple", X.TRIPLE]]) if (was < lv && P.lv >= lv) X.tell(id); };
})();

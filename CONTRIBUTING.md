# Working on Shadow Doors

Plain HTML, CSS and JavaScript with no build step, drawn with a copy of Three.js in `vendor/`. Open `index.html` from disk, or serve the folder. A push to `main` goes live.

To try your own copy on a phone, put the computer and phone on the same Wi-Fi, run `python -m http.server 8750` in this folder, then open `http://<the computer's address>:8750` on the phone. `index.html?touch` shows the touch controls on a computer, and `?desktop` hides them on a phone.

## The story

**This gives away the ending.** Keep new lines true to it.

- **Before.** Tam was nine, the only son of the Doorwright and Asta, in Gullhaven. Rowan taught him to sail. Three years ago Tam took his skiff, the Biscuit, out past the point. Rowan found it with nobody in it, and still blames himself. Asta left for Cairnhold.
- **The voice.** The First Door has always stood under the oldest stones in the middle of the island, with a bar across it. What's behind it has no voice, so it borrows one you'd open a door for. It called to the Doorwright in Tam's voice. He took off the bar, but the door was still too heavy to open, and it asked him for more. It took him three years to make sixteen, one for every place Tam had ever asked to see.
- **The staff.** The night he turned the first five keys, he threw the bar in the sea so nobody could shut the doors. It washed up at Rowan's feet. It's the Shadow Staff.
- **The mystery.** Nobody knows who's opening doors, or how many there are. After the third is shut, a dark figure with keys opens three more.
- **The turn.** The Doorwright comes after the fifth door, and Rowan knows him. He opens four more, and the last four after the ninth. By then we know about Tam, and that Rowan found the boat.
- **The low point.** After the thirteenth, every door he made has been open and nobody has come home. At fourteen, Asta sets out: in three years the voice has never once asked for its mother.
- **The end.** With sixteen shut, the First Door is the only way left through. Rowan beats him there, and he goes down on his knees in front of it. The voice says to open it, and he asks what it called its boat. It doesn't know. He gives Rowan the last key, and once Rowan turns it, it's only a door. Asta sits down with him, the lamps are lit, and Rowan sails the Biscuit out past the point and home again.

The short scenes (`src/scenes.js`) and what the Doorwright says (`LINES` in `src/drama.js`) tell all of that by themselves, a line or two at a time. The villagers (`src/towns.js`), the carved stones (`src/stones.js`) and the Journal (`CHAPTERS` in `src/menu.js`) add to it, and nobody has to find them. What's left open on purpose: what the thing behind the door is, and whether the staff chose Rowan.

Scenes play when a village wakes up, at six, ten and fourteen doors, after each of the Doorwright's visits, and when Rowan gets something new. Any button skips one. They come at two moments only, when a door has just shut and when the Doorwright has just been driven off: Rowan dances, everything that's due plays as one piece (`S.beat` and `program` in `src/story.js`), and then he's let go. A new scene goes in `program`, not on a timer. Other doors bring only a voice (`HEARD` in `src/story.js`).

## How it works

- `src/data.js` has the levels, the doors, the lands, and which shades wait in each room. It also has the version number, `G.VERSION`: raise it with every change. Start here to change how hard it is: `G.hurts` is how much of each hit you take.
- `src/moves.js`, `src/moves2.js`, `src/moves3.js`, `src/moves4.js`, `src/moves5.js` (flips, wall kicks and balancing) and `src/moves6.js` (the dances, timed in beats to match `A.party` in `src/audio.js`) have every animation as a short list of poses, with when it hits, how hard, and how far it throws. A hit picks at random from its list, never the same one twice running, and most can also play mirrored. Add one to a list and the game uses it.
- `src/moves8.js` has the moves for the second set of combos, and the poses for the scenes. `src/arts.js` says when each of those combos happens (`X.pick`) and does the staff throw, the lightning and the shadows.
- `src/gifts.js` is what Rowan learns along the way (`G.gifts.has("glider")`), when, and what each pop-up says. `SLAM` and `TRIPLE` are the levels, and `GAP` the least time between two.
- `src/blight.js` is the dark places: clouds, knocking, and finding a door nobody has seen. `WAVES` in `src/data.js` says which doors open when, and which can be seen from far off.
- `src/moves7.js` has more of Rowan's moves, his fighting stances (`M.guard`), the finishing moves (`M.finisher`), and how each shade stands (`M.stance`), taunts (`M.taunt`), staggers and comes on (`M.enter`). `M.foeAlt` has other ways to do the same attack: they must land at the same moment as the first.
- `src/anim.js` blends the poses, bends the arms to reach the staff, and draws the trails and the scarf. Each body is one surface over a skeleton, so joints bend smoothly (`body1` decides which bones move each point). `A.snap` holds a pose before a blow and crosses to it in a frame or two, without changing when it lands. `R.follow` is what comes after the pose: feet finding the ground, a body giving way to a hit (`R.jolt`), hair trailing, and the smear on a fast move. Call `R.free()` when a body is thrown away.
- `src/drama.js` stages things: finishing moves, entrances, what the Doorwright says (`LINES`), his falling keys, speed lines, and the frames where the picture turns to ink.
- `src/score.js` is the music. Each tune is a line of numbers for the notes of its scale, and the chords are worked out from it. `more` is a tune's second half. `X.fight` adds instruments as `X.heat` rises, and plays the Doorwright's own tune (`wright`) against him, with Tam's taking over as he weakens. `X.mood` is the layers that come and go on the land (running, flying, shades near, night). Keep low notes short: nobody wants a drone.
- `src/doorwright.js` is what the Doorwright looks like: a villager's body and face (`src/folk.js`) in a coat cut the way Rowan's is. He isn't a shade, so he never bursts. `D.down` in `src/drama.js` is what happens when he's beaten: he leaves through a door of his own, or the last time he kneels and `X.ending` in `src/scenes.js` starts in the room they're in.
- `src/wright.js` is what the Doorwright builds in a fight: one function for each trick, `DOES` for which he has in each fight, and `X.zones` for the ground that's about to hurt, which the test player reads too.
- `src/rings.js` is the ten staff rings and what each does (`LIST` at the top). `src/trials.js` is the five trials that give half of them, and `src/tales.js` the side stories that give the rest. Each trial and story is one entry in a list, with its place, its steps and its words.
- `src/shapes.js` makes the smooth shapes and surfaces, `src/rowan.js` builds Rowan from them (the ideas behind his design are at the top), `src/looks.js` every shade, `src/figure.js` the body the villagers share, `src/folk.js` who wears what, and `src/flora.js` the trees, plants and rocks (detailed near you, simple far off). The shades have big heads; Rowan is leaner. If his size changes, check his hands still meet ledges, bars and lines (`up` in `P.ridePose`).
- `src/ruins.js` is the old stonework: walls of worn blocks, broken columns, rubble, ivy, and the stone itself with its cracks and moss, which stay put on pieces that move (`G.ruin.movers`). It all stays inside the plain box you bump into. Stones are kept in small whole numbers as they're made (`RU.pile`), and `X.slim` and `X.pack` in `src/light.js` do the same for everything else on a computer. That's most of what the game holds in memory, so new shapes should go the same way.
- `src/herds.js` is the packs that roam the land, and spotting them from the air.
- `src/combos.js` lists the combos, and the level each one opens at. `src/tutorial.js` is the tutorial.
- `src/player.js` is Rowan and the camera, `src/enemies.js` the shades and the Doorwright (their health and timing are at the top).
- `src/locals.js` has the monsters that keep to one land: their looks, numbers, moves, and what they throw or leave on the ground. Each one's `land` is its home, and the packs and rooms in `src/data.js` say where it waits.
- `src/spiral.js` is the spiral that A sends out on the ground.
- `src/glider.js` is the glider. `PLAIN` at the top is how it glides before it has an engine. `OUT` and `IN` are how fast and how high it flies with one, outside and behind the doors, and the line under them is how steeply it dives and climbs, and what that does to its speed.
- `src/parkour.js` is ledges, bars, rails and lines, and what stops you at an edge. `src/scenery.js` is how walls, pillars and crystals join a fight.
- `src/kit.js` builds the jumping parts, used behind the doors and by `src/courses.js`, which has the old rings and the great climbs outside. `src/sites.js` has the ten kinds of ancient ruin (`KIND`); `G.SITES` in `src/data.js` says where each one stands.
- `src/chart.js` is the map's own plain model of the island. It leaves out trees, grass and buildings so the map opens at once.
- `src/worlds.js` is what makes each world behind a door its own: its way across, route, room shapes, sky and what's in the air. Nothing floats off to the side: an island he can't reach looks like one he could glide to.
- `src/rifts.js` runs the fights out on the land, and the portals before the last door. What's been beaten for good is in `G.rifts.still`, which goes in the save. `src/fx.js` has the sparks, shockwaves and cracks, and `src/post.js` the glow, soft shading in corners, and color over the whole picture (off when Picture is set to Fast; the shading is only on the sharpest setting).
- `src/temples.js` builds what's behind the doors. `src/story.js` keeps track of the doors, the Doorwright's visits (`VISITS` sets how strong each one is, and `chase` keeps him after Rowan), the last fight and the save.
- `src/world.js` makes the land and the gloom around open doors. `src/life.js` is the animals, birds, and what drifts in the air.
- `src/towns.js` is the villages, what everyone says, and the favors (`TASK`). `src/roads.js` lays the roads and bridges. `src/stones.js` has the carved stones, and `src/scenes.js` the short scenes that tell the story. `X.sealed` says which scene each door brings. A last shot marked `home` ends on the camera you play with, so there's no cut.
- `src/feel.js` has the landing mark, the rings that warn of big blows, the grade after a fight, and the closer look at the last hit.
- `src/hud.js` and `src/menu.js` are everything drawn on top. `src/pads.js` knows each kind of controller, its button names and any you've changed; `src/input.js` reads it, `src/audio.js` makes the sounds. `src/touch.js` is the stick and buttons on a touch screen, and `src/light.js` draws less and uses less memory on a phone.

## The debug menu

Press **~** (the key left of 1) at any time, even on the title or in the middle of a scene. The game waits while it's open. It works with the mouse, the arrow keys or a controller.

- **Story** goes to any moment, forward or back, and changes single things: fights with the Doorwright, favors, stones, chests, rings, trials and side stories. It also plays any scene without changing the game.
- **Doors** sets each door to not yet, hidden, open or shut, goes to it, or goes in. Behind a door it can clear the room, go to the end or shut it.
- **Rowan** is his level, abilities and combos, and cheats. **Shades** brings any of them in. **World** is the time, sky and game speed. **Travel** is a map: click it to go there.
- **Saves** has your own game, copied before the first change, and three slots. Undo takes back the last 40 changes to the game. Cheats last until you reload the page.

It's all in `src/debug.js`. The story is only ever changed through a save (`S.data` and `S.restore` in `src/story.js`), so anything new you want it to change has to be in the save. Add a story moment to `MOMENTS`, a scene to `SCENES`, and a new cheat to `G.tweak` in `src/settings.js` and `BADGE`.

- Anything that stays on screen for a set time asks `G.words(secs)` in `src/settings.js` how long, so the Reading speed setting reaches it. Scenes and entrances run their whole clock by it.
- `src/photo.js` is photo mode. `src/recorder.js` keeps the last five minutes of buttons, places and slow frames in memory, and saves them as a file on F8 or from **Settings**. Nothing is sent anywhere.
- `prepare` in `src/main.js` gets every effect ready while the page says Loading, doors included, so nothing stutters the first time it's seen. `src/early.js` makes the renderer and the first lamp early, and starts on the land's shaders while the rest is still being built. Every light has to exist by then: one added later means making every shader again. Firefox makes shaders one at a time, so there the doors' wait until they're opened. Anything new with its own shader has to be on screen in there. Shader errors are only reported with `index.html?shaders`. `weld` in `src/anim.js` keeps each corner of a body once.
- Stone and plants between the camera and Rowan thin out (`uWho` in `src/ruins.js` and `src/flora.js`), and `slim` in `src/player.js` says what the camera goes through.

## The test lab

These run by themselves, in real browsers. The game needs none of it.

1. `npm install`, for Playwright, ffmpeg and pixelmatch. Chrome has to be on the computer already.
2. For Firefox and Safari's engine too: `PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install firefox webkit`.
3. `npm test` runs every check below at once, in about a minute and a half. What the rest make goes in `tests/lab/out/`.

- `node tests/lab/checks.js --in=firefox` (or `webkit`) does the same in another browser. `--only=story,bugs` picks some. With a busy computer, `--at=2` runs fewer at a time.
- `node tests/lab/play.js --skills=0.3,0.9` plays the whole story at each skill. `--seed=4` gives it the same luck every time, and `--rings` puts two random rings on.
- `node tests/lab/chaos.js --secs=60 --seeds=2` mashes buttons all over the game. It names each run that went wrong, and `--again=meadow:foes:2` plays that one again exactly.
- `node tests/lab/smooth.js` times real frames in ten scenes, and `--why` says what code was behind a slow one. `--long --minutes=15` looks for memory that keeps growing.
- `node tests/lab/film.js --only=boss` films a scene, draws it as a sheet of stills, and looks for flashes. `node tests/lab/listen.js` records the sound and measures how loud it is.
- `node tests/lab/pictures.js --since=HEAD` takes the same pictures before and after a change, and says how much of each is different.
- `node tests/lab/trials.js` has test players take each trial a few times, and says how often they win and how long it takes.
- `node tests/lab/loading.js` times loading in each browser. `node tests/lab/recording.js file.json` reads a recording made with F8. `--again` plays it back (close, but not exact: luck isn't recorded).

Run `smooth.js` and `loading.js` with nothing else going on, or they measure that.

## Tests by hand

Paste a file into the browser's console on the title screen, then run one of these.

- `tests/bot.js` plays with a pretend controller, and replaces the saved game. `bot.checks()` tries each move and screen, `bot.story(0.7)` plays the story (the number is how often it dodges, 0 to 1), and `bot.walks()` walks from the first ring to every door. `bot.story()` skips the walks. `bot.tour("hill")` does only the jumping behind one door, and `bot.climb([[x, y, z], …], [x, y, z, 0])` climbs a list of places from a start.
- `tests/bot2.js` (paste it after `bot.js`): `bot.news()` checks combos by level, crystals and lines after a fall, `bot.lesson()` plays the tutorial, and `bot.reach()` checks that X reaches shades far off or below.
- `tests/all.js`: `await all("bugs")` loads a check with `bot.js`, runs it, and shows only what went wrong. It needs the page to come from a server, not from disk.
- `tests/bugs.js` (after `bot.js`): `bugs()` plays through every bug found so far, to see that none is back. `tests/monkey.js` (after `bot.js`): `monkey(60)` mashes random buttons for a minute and lists anything that should never happen, such as being inside a wall. `monkey(60, "meadow")` does it behind a door, and `monkey(60, 0, 7, { foes: 1, rage: 1 })` adds shades and Storm. Use a fresh page: it says so if Rowan never moved.
- `tests/towns.js` and `tests/feel.js` (after `bot.js`): `towns()` plays the villages, favors, travel, journal and settings, and `feel()` checks the marks, grades, scenes, stones and door worlds.
- `tests/debug.js` (after `bot.js`): `await debug()` goes to every moment, watches every scene, and tries every door, cheat, place and save on the debug menu.
- `tests/drama.js` (after `bot.js`): `await drama()` checks the finishing moves, the entrances, the Doorwright's four fights and how he leaves each one, feet on a slope, Rowan's hair and keys, and the tunes.
- `tests/reading.js` (after `bot.js`): `await reading()` times messages, scenes, entrances and voices at each reading speed.
- `tests/wright.js` (after `bot.js`): `await wright()` checks that each thing the Doorwright builds hits whoever stands still, misses whoever moves, and is gone afterwards. `tests/rings.js` (after `bot.js`): `await rings()` finds, loses and wins every trial, plays every side story, and checks what each ring does.
- `tests/story.js` (after `bot.js`): `await story()` plays every scene, checks how Rowan comes by the slam, the triple jump, the glider and its engine, flies both gliders, and loads saves from when there were twelve doors. `tests/reel.js` puts pictures from the scenes side by side.
- `tests/waves.js` (after `bot.js`): `await waves()` checks the doors opening in waves, the dark places, finding a door, the pop-ups for new moves, and old saves. `await beats()` shuts all sixteen doors and checks that no scene starts while you're playing. `tests/dark.js` stands Rowan near a dark place to look at it: `await dark("wood", 420)`.
- `tests/polish.js` (after `bot.js`): `await polish()` checks photo mode, being knocked out, the record, game speed, outlines, and some 200 damaged saves. `tests/recorder.js`: `recorder()` checks what F8 keeps.
- `tests/arts.js` (after `bot.js`): `arts()` does each of the twelve newest combos, and checks that it waits for its level. `arts(true)` draws them. `bot.js` gives Rowan all his moves from the start (`G.gifts.all`); only `story.js` turns that off.
- `tests/force.js` (after `bot.js`): `force()` checks that blows and slams get stronger with speed and height.
- `tests/dances.js` (after `bot.js`): `dances()` checks that no part of Rowan goes through the ground in any dance, and that he isn't left floating.
- `tests/levels.js`: `levels()` checks every level behind a door for scenery he could mistake for somewhere to land, and for rock hanging under a moving platform.
- `tests/quiet.js` (after `bot.js`): `quiet()` clears the ground by every door, waits, and checks that nothing comes back and the door can be opened.
- `tests/herds.js` (after `bot.js`): `herds()` checks that packs roam far off without noticing you, and that you can drop on one from the glider.
- `tests/spiral.js` (after `bot.js`): `spiral()` checks how far the spiral reaches, what it hits, and what stops it.
- `tests/glide.js` (after `bot.js`): `glide()` checks the glider (steering, diving, climbing), and Storm on LB and RB.
- `tests/locals.js`: `await locals()` checks that each land's monster is found only there, and that all its attacks land and end. `locals.film([["magma", "spew", 0.55]])` draws a move partway through.
- `tests/scape.js` and `tests/relief.js` draw pictures of the land: `scape([[x, z, up, look x, look z, look up]])`, and `relief()` for the north from above.
- `tests/ruins.js` (after `bot.js`): `ruins()` checks that the ruins stand clear of everything, climbs to their chests, and times the map; `prowl()` (after `monkey.js` too) mashes buttons in each kind.
- `tests/hearing.js` (after `bot.js`): `await hearing()` plays a fight through the game's sound desk and looks for gaps and broken values; `await hum()` checks that no low note drones on under the music; `await soundness()` checks that finished sounds are let go and that sound comes back if it stops (click the page first). `tests/noise.js` does the same with every sound at random.
- `tests/touch.js` plays with pretend fingers. Open `index.html?touch` in a window the size of a phone held sideways, then `await touchTest()`.
- `tests/jumps.js` (after `bot.js`): `jumps()` measures every jump, `slides()` checks that missing the jump on the Frost Door's ice means a fall, and `escape()` tries to get away from the tutorial's fights.
- `tests/load.js`: `await loading()` shows which scripts take the time while the game loads. It needs a server too.
- `tests/watch.js` (after `bot.js`): `watch("frost", 30)` plays one door over and over for 30 seconds, and says where it was if it never got through. The last door is `"first"`.
- `tests/pads.js` (after `bot.js`): `pads()` plugs in ten kinds of pretend controller, and checks that every button works and is called the right thing. Reload the page afterwards.
- `tests/studio.js` is for judging Rowan: `studio()` from every side, `studio("face")`, `studio("close")`, `studio("moves")`, and `studio("far")` at the size you see him in the game. After `bot.js`, `film("run")`, `film("fight")` or `film("glide")` shows him moving in the real game. Reload the page afterwards.
- `tests/lineup.js` and `tests/zoo.js` stand models side by side: `lineup(["rowan", "shade"])`, `zoo(["stag", "oak"])`. Reload the page afterwards.
- `tests/views.js` draws set places side by side: `views("land")`, `views("regions")`. `tests/people.js` does the same for a village: `people("redwell")`. `tests/speed.js` (after `views.js`) says how long a frame takes and what on: `speed()`.
- `tests/poses.js` draws animations as strips of frames, to check by eye: `poses("light")`, or `poses("foe", "shade")`.
- `tests/sounds.js` plays every sound silently and measures it: `await sounds()` lists how loud and long each one is, and marks any that clip or are too quiet. Reload the page afterwards.

## What it leaves out

This version is about the fighting and getting about. Nobody sells anything, and there's no armor or money: gifts from the villages and the staff rings are the only things to own. Voices are written, not spoken. The first draft had a bow with sixteen arrows, armor, skills, puzzle temples and dialogue. All of that is out, and kept in `archive/first-draft-with-bow.zip`. `archive/second-draft-staff.zip` is the first staff version, before launchers, air combos, Storm and rifts. `archive/third-draft-combos.zip` is the one before ledges, scenery in fights and the bigger island. `archive/fourth-draft-big-island.zip` is the one before the tutorial, the five extra doors and the current models.

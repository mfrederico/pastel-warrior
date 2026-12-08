# pastel warrior

**Slug:** `pastel-warrior` · **Template:** empty 2.5D (play on a flat plane, drawn in three.js from a fixed isometric camera: a floor, a sky and light, nothing else yet: build it from the brief) · **Created:** 2026-12-08

## Brief

A 2.5D voxel game, drawn in 3D from a fixed isometric camera over a flat plane, played with WASD or the arrow keys, the mouse to aim and click and a click to move where you point, where you dodge and survive, shoot, fight up close, collect things, explore, solve puzzles and build things.

**How it plays.** WASD to move, the mouse to aim. A roguelike that saves your progress. It must have an inventory, and the inventory is limited. You gather weapons, armour and magic items such as rings, boots and more.

**Art direction.** A pastel world, generated anew each run. It starts in an outdoor forest.

**World and story.** enemies will
  try to fight you for their right, but in the beginning you have to start by begging enough to gather gold to
  buy a sword, to then go run quests for townsfolk, such as killing ogres under the bridge, and looting them and
  bringing back quest items for the townsfolk to gain fame and noteriety.  gathering enough elements to build
  larger swords and finding magic items in caves and boss drops.

## How it plays

_Chosen when the game was summoned: these are costly to change later, so they lead the design._

- **Seen:** In 2.5D: the play is on a flat plane, drawn in 3D from a fixed isometric camera. Screen directions move the player (up is away from the camera).
- **What the player does:** dodge and survive, shoot, fight up close, collect, explore, solve puzzles, build.
- **Played with:** Keyboard (WASD or the arrows), Mouse aim (point and click to act), Click to move (click where to go).

### Controls: actions, not keys

Game code asks for an action (`move`, `fire`…), never for a key or a button. One table maps each action to its
binding on each way to play: `CFG.CONTROLS` in js/config.js for a kit game, the Input Map in project.godot for a Godot game.
Another device later (a gamepad for a console release, a remapping screen) is new bindings in that table, not new code.

| action | keyboard | mouse aim | click to move |
|---|---|---|---|
| `move`: move | WASD / arrows | · | click the ground: walk there |
| `fire`: shoot | Space / J | left click | click a target |
| `aim`: aim | · | point | · |
| `attack`: attack | L | right click | click an enemy |
| `use`: place / use | E | · | click the thing |
| `pause`: pause | Esc / P | · | · |

_A · is an action that way to play does without (it happens by itself, or another action covers it)._

## Design

_The design doc the planner writes: the fantasy (what the player is and does), the core loop, what makes a run end, what
the player collects or builds, the enemies and how each one threatens, the levels or waves, the sounds and music the
game needs (a list of SFX keys and theme names), what sells it (the hook, the screenshot, the price point)._

### The fantasy

You are nobody. You wake at the edge of **Puddlebrook**, a little pastel town in a clearing of an outdoor forest, with
empty pockets and a patched tunic. Enemies will try to fight you for their right to the woods, so first you **beg** the
townsfolk for coppers until you can buy a sword from the smith. Then you run quests for the townsfolk (killing the
**ogre under the bridge**, looting it, bringing its tusk back), and each quest done earns **fame**. You gather
**elements** to have the smith forge larger swords, and find magic items (rings, boots, armour) in the **caves** and as
boss drops. From beggar to the hero of Puddlebrook: that rise is the run.

Everything is **voxels**: chunky pastel blocks (mint grass, lilac trunks, peach rooftops, butter-yellow coins, baby-blue
water), soft light, no outlines, drawn in three.js from the fixed isometric camera. The world is **generated anew each run**
from a seed: the town always sits in the middle, the forest, the river and its bridge, and the cave mouth are placed
around it differently every time.

### Controls (as "How it plays" set them)

WASD / arrows move (screen-up is away from the camera); the mouse aims; left click (or Space / J) **fires** the ranged
weapon toward the pointer; right click (or L) **attacks** up close with the sword in the facing / aimed direction;
E **uses**: beg from the nearest townsperson, talk, open a chest, trade at the smith, press a rune stone. Click on the
ground walks there; click on an enemy attacks it (walks into reach first); click on a thing uses it. I opens the
inventory (keyboard), the bag button opens it by touch; Esc / P pauses. Every binding lives in `CFG.CONTROLS`.

### The core loop

1. **Beg and gather** in town and at the forest edge: E beside a townsperson asks for a coin (each person has a cooldown
   and a mood: beg too often and they shoo you). Bushes shaken with a swing drop a coin now and then.
2. **Buy a sword** (the smith sells the Twig Sword for `sword_price` gold). Before that the player has only a sling that
   fires pebbles: weak, but enough to keep slimes off.
3. **Take a quest** from a townsperson with a "!" over their head, go out into the forest, fight, loot.
4. **Come back to town**: hand in quest items for gold and **fame**, sell loot, have the smith forge a bigger sword from
   elements. Entering town **saves the run**.
5. Go deeper: the bridge, then the cave, then the cave's boss.

### Inventory (limited)

A bag of **8 slots** (`CFG.BAG.slots`) plus **4 equipped slots**: weapon (sword), armour, ring, boots. Gold is not in the
bag. Elements stack to 5 a slot, quest items take a slot each, gear takes a slot each. A pickup with no room stays on
the ground and the player hears `full`. The inventory screen pauses play: click an item (or tap it, or arrows + E) to
equip, drop or sell it (sell only in town).

### What the player collects

| thing | what it does |
| --- | --- |
| **coin** | gold, for the smith and for begging's sake |
| **gel** (from slimes) | the baker's quest item; also sells for a coin |
| **elements**: moonstone, ember shard, leafsteel | forging material; each forged sword needs a mix |
| **swords**: Twig (bought), Bramble Blade, Ember Edge, Moon Greatsword (forged) | sword damage, reach and swing time grow; the bigger ones are slower |
| **armour**: Quilted Vest, Shell Mail | reduces damage taken |
| **rings**: Ring of Sparks (pebbles become magic bolts), Ring of Mending (slow heal) | magic items, found in caves and boss drops |
| **boots**: Hopper Boots (faster), Dash Boots (a short dodge when the move key is double-tapped) | magic items |
| **quest items**: ogre tusk, golem heart | handed in for fame |
| **heart berry** | heals |

**Building** is the smith's forge: bring the elements a recipe lists and gold, get the next sword. Recipes live in a
data table in config.js.

### Enemies and how each threatens

| enemy | where | how it threatens |
| --- | --- | --- |
| **Slime** (mint, wobbling cube) | forest, near town | hops toward you in bursts; touch damage; drops gel. The first thing you fight with a sling |
| **Thornwolf** (lilac voxel wolf) | deep forest, packs of 2 to 3 | circles at a distance, then **lunges** in a straight line after a short crouch: dodge sideways |
| **Goblin archer** (peach hood) | forest clearings, on the far bank | keeps its distance and **shoots arrows** you must dodge; flees if you close in |
| **Bridge Ogre** (big, rose-grey) | under the bridge, the miller's quest | slow; raises its club and **slams**: a ring on the ground shows the area a beat before; drops the ogre tusk and gold |
| **Cave bat** (pale blue) | caves | flutters in erratic swoops, hard to hit with the sword, easy with bolts |
| **Geode Golem** (the cave boss, crystal blocks) | the cave's deepest chamber | rolls crystal boulders in lines, then slams; at half health it spawns crystal shards that orbit it. Drops the golem heart and a magic item |

### The places

- **Puddlebrook** (the hub, always at the centre): the **smith** (buy, forge, sell), the **baker** (quest: bring 5 gels),
  the **miller** (quest: kill the ogre under the bridge, bring its tusk), the **elder** (quest: bring the Geode Golem's
  heart from the cave; unlocks once the miller's quest is done), and two **beggable passers-by**. No enemy enters town.
- **The forest** (generated): trees and bushes in blobs, clearings, a **river** with one **bridge** where the ogre waits,
  enemy camps that grow harder with distance from town, chests, heart berries.
- **The cave** (entered through its mouth in the forest; its own small generated area): bats, chests with magic items,
  a **rune puzzle** before the boss chamber: three rune stones must be pressed in the order the door's glyphs glow (the
  order changes each run); a wrong press resets them and wakes a bat.

### How a run ends

Health reaches zero: the fame earned goes to the best score, and game over offers **Continue from save** (back to the
last save, as it was then) or a new run (a new world). Death does not wipe the save. Bringing the golem heart to the elder **wins** the run (a victory screen, fame counted,
a new world on the next run). The run in progress **saves** each time the player enters town and on pause, so a reload
continues it from the title ("Continue").

### Score

**Fame** is the score: quests give it (baker 10, miller 30, elder 100), every kill adds a little, forging a sword adds 5.
The best fame survives reloads.

### The wider world (planned from the producers' notes, 2026-12-08: T13 to T37)

- **Small comforts:** the town **well** heals to full for 5 gold (E); a sword swing at a **tree** shakes it and now and then drops
  **heart berries** that go in the bag as food; a failed beg (a shoo or a refusal) costs a little **fame**, which can go negative.
- **Knowing where you are:** a **quest log** screen (active and completed quests); **Tab** opens a large map of the explored world.
- **Growing stronger:** health becomes an integer **pool of hit points** (not hearts); kills give **experience**, less for
  each kill of the same kind (with a floor, so it never feels worthless); a **level up** raises hit points (plus a strength
  share) and gives a point for an attribute: **charisma** (begs succeed more, up to always; guards let you through easier),
  **strength** (harder hits, heavy armour without its slow), **dexterity** (faster swings, wider reach), **intelligence**
  (critical hit chance and damage).
- **Sound:** every key the game plays gets a rich layered fallback in the game's own code (SFX.FALLBACK), every piece's
  reactions play a fitting sound; the producer can still redesign any of them in the SFX editor.
- **Beyond the forest:** the **bridge is sealed** until the ogre is dead. Away from the bridge (the opposite side of town)
  lies the **Seaside**: sand, waves, **fishing** (a cast, a bite, a reel, after @fishmonger) for fish, gold and junk to sell.
  Across the bridge, through the forest, the walled **City** (Highcrest): spear **guards** turn you back until you show the
  **key to the city** the baker gives once the ogre is dead; a city baker and an armourer; five city quests; four gates.
- **Outside the city:** the **Desert** (scorpions that poison, dust wraiths that desiccate; an old **lakebed** with an oddly
  shaped **scabbard**), the **Graveyard** (ghosts, ghouls, skeletons, goblins, wolves; the **catacomb** of the **Skeleton
  King**, a magic ring and a **sealed scroll** no one can read until the city **scholar** does: "the bearer of this scroll is
  destined for greatness": fame, and the scholar's family ring), the **Sunken Marsh** (bog frogs and will-o'-wisps; a drowned
  shrine holds the **Oldguard Blade**, the sword the scabbard fits) and the **Frostpine Pass** (ice wolves and the **Frost
  Troll**, who keeps the lost **War Banner** of the northern watch).
- **The end:** the scroll's greatness, the sheathed Oldguard Blade and the War Banner open the **Palace**; the **Emperor**
  sets the final challenge: hold the north gate against the **Army of the North** (waves, then its Warlord). Beating it wins
  the run (the golem heart becomes an elder quest, not the victory).

### Pieces (what a producer can open and change)

Every thing the player sees or meets has its piece file in `js/pieces/`, its numbers as values in `define()`, its
reactions as listeners. The engine (world.js, stage.js, render.js) moves, collides, draws and emits `spawn`, `hit`,
`die`, `touch`, `pickup`, `use`, `beg`, `quest-done`, `slam`, `timer`; it offers functions such as Damage, Drop,
GiveGold, GiveFame, AddItem, Shoot, Heal, Spawn, Say (a speech bubble), OpenShop, Shake, Sparks, PlaySound.

| piece | its values a producer would change | what it reacts to |
| --- | --- | --- |
| **player** | hp, speed, sling damage, pebble speed, invulnerable time after a hit | hit (loses hp minus armour, dies at 0), pickup (adds to bag or `full`), die (ends the run) |
| **passerby**, **baker**, **miller**, **elder** | beg chance, beg cooldown, coins per beg, patience; quest item, count, gold and fame rewards | beg (gives a coin or shoos), use (gives a quest or takes the items and pays) |
| **smith** | sword price, sell share | use (opens the shop) |
| **slime** | hp, speed, hop time, touch damage, gel drop chance, fame | hit (hp, knock-back), die (gel, coin, fame), touch (damages the player) |
| **thornwolf** | hp, speed, lunge speed, crouch time, damage | hit, die, timer (crouch then lunge) |
| **goblin** (archer) | hp, range, arrow speed, fire interval, flee distance | hit, die, timer (shoots) |
| **ogre** | hp, slam radius, slam warn time, damage, gold | hit, die (tusk + gold), timer (slam) |
| **bat** | hp, swoop speed, damage | hit, die |
| **golem** | hp, boulder speed, slam radius, shard count at half hp | hit (phase change at half), die (heart + magic item), timer (boulders, slam) |
| **pebble**, **bolt**, **arrow**, **boulder** | damage, speed, life | touch (damages what it meets, then is gone) |
| **coin**, **gel**, **element**, **berry**, **gear** (each sword, armour, ring, boots as its own piece) | value, heal, stats (damage, reach, armour, speed, etc.) | pickup |
| **bush**, **chest**, **rune**, **cavedoor** | coin chance; loot table; order | hit (bush drops a coin), use (chest opens, rune is pressed), the door opens when the runes are right |

`CFG` keeps what belongs to the whole game: the camera, the world size and its generation, the bag size, the recipes,
the controls.

### Sound and music

**SFX keys:** `beg`, `shoo`, `coin`, `swing`, `shoot`, `bolt`, `hit`, `kill`, `hurt`, `die`, `pickup`, `full`, `equip`,
`buy`, `forge`, `quest`, `fame`, `chest`, `rune`, `door`, `lunge`, `arrow`, `slam`, `boss`, `win`, `start`, `tab`, `talk`, `rustle`.

**Music themes:** `title`, `town`, `forest`, `cave`, `boss`, `win`.

### What sells it

- **The hook:** "Start as a beggar. End as a legend." A cosy pastel roguelike where you earn your first sword one copper
  at a time, and every run is a new forest.
- **The screenshot:** the ogre's slam ring glowing on mint grass under a lilac-and-peach voxel bridge, the player with a
  glowing Ember Edge stepping out of it, coins scattered, the HUD showing gold, fame and a full bag.
- **The price:** $4.99 on itch.io (a short, replayable run of 20 to 30 minutes; a pay-what-you-want demo of the forest).

## Acceptance criteria

_Checkable claims the reviewer tests the build against. One per line, each true or false._

- [x] `../../studio/bin/lint` reports nothing to fix. (check: lint)
- [x] The game loads with no console errors and a 60 s soak with `?soak=60&fast=4` reports `ok: true`. (check: soak)
- [x] Title, play and game over screens exist and are reachable with the keyboard and by touch. (check: read)
- [x] The score, the best score and the settings survive a reload. (check: read)
- [x] Every action in "How it plays" works on each way to play listed there, and game code reads actions (the bindings table), never keys directly. (check: read)
- [x] The camera stays isometric and fixed in angle; screen-up moves the player away from it. (check: shot)
- [x] Every thing that plays has its piece file, with its numbers as values and its reactions as listeners (check: lint)
- [x] The bag holds 8 slots plus weapon, armour, ring and boots; a pickup with no room stays on the ground and plays `full`. (check: read)
- [x] The autopilot starts with no sword and 0 gold, begs coins from townsfolk, buys the Twig Sword from the smith, fights slimes in the forest and reaches game over without errors. (check: soak)
- [x] Each enemy shows its threat before it strikes: the wolf crouches before its lunge, the ogre and golem draw a slam ring on the ground before the slam. (check: shot)
- [x] Each new run seeds a new forest around the same central town (trees, river and bridge, cave mouth placed anew); entering town saves the run, and Continue on the title restores gold, bag, gear, quests and that seed. (check: read)
- [x] On a phone the HUD (hp, gold, fame, bag button) and the touch buttons for fire, attack and use fit and read inside the canvas. (check: shot phone)

- [x] The camera is about 50% closer than before (CFG.STAGE.cam.view 600 instead of 900), and a foe notices the player only within about 70% of the distance from the player to the nearest screen edge, so it is on screen when it starts to hunt; the autopilot still reaches game over. (check: shot and soak)
- [x] A flat minimap in a HUD corner shows the forest around the town (town, river, bridge, cave mouth) with the player's dot and facing, and fits beside the HUD on a phone. (check: shot and shot phone)
- [x] The minimap starts covered by fog of war; it clears around the player as they walk (the town is known from the start); what has been explored survives entering town and Continue, and a new run starts fogged again. (check: shot and read)

- [x] Food from the bakery sits in the bag (stacking) and heals when eaten from the bag screen (keyboard, mouse and touch), never above max health; eating at full health does nothing and keeps the food. (check: read and shot)
- [x] Once the baker's gel quest is handed in, E on the baker opens the bakery shop selling healing food for gold; before that the baker says the oven opens once the gels are brought; the autopilot buys and eats food without errors. (check: soak and shot)

- [ ] The well in town heals to full for 5 gold on E (it says so and takes nothing at full health or with too little gold); a sword swing at a tree shakes it and sometimes drops heart berries that stack in the bag and heal when eaten; a failed beg costs fame, which can go below zero and shows so in the HUD. (check: read and shot)
- [ ] A quest log screen lists active quests (with progress) and completed ones, by keyboard, mouse and touch; Tab (and a touch button) opens a large map of the explored world with the player, the town and the known places marked, fog where unexplored. (check: shot and shot phone)
- [ ] Health is an integer pool of hit points shown as a bar with numbers; kills give experience with a per-kind falloff that never drops below its CFG floor; a level up raises max hit points (plus a strength share) and asks for one point in charisma, strength, dexterity or intelligence, and each attribute measurably changes its rule (beg chance, damage and armour slow, swing time and reach, critical chance). (check: read, shot and soak)
- [ ] Every sound key the game plays has a layered fallback in the game's code (not sfx.js), and every piece that the player hits, kills, picks up or uses plays a sound in its reactions. (check: lint and read)
- [ ] The bridge cannot be crossed (nor the river) while the Bridge Ogre lives; once it is dead the way over opens. (check: read and soak)
- [ ] The Seaside lies on the town's side away from the bridge, its own area with sand, sea, fog and minimap, saved like the rest; fishing there (cast, bite window, reel with tension) lands fish, gold and junk that the smith buys. (check: shot and soak)
- [ ] With the ogre dead the baker gives the key to the city; the City across the bridge has four gates, spear guards that block the way without the key (charisma helps), a baker and an armourer with their own stock, and five city quests that pay fame. (check: shot and soak)
- [ ] The Desert (scorpions that poison, dust wraiths that desiccate, the lakebed and its scabbard), the Graveyard (ghosts, ghouls, skeletons, goblins, wolves) with the catacomb and the Skeleton King (a magic ring and the sealed scroll), the Sunken Marsh (the Oldguard Blade the scabbard fits) and the Frostpine Pass (the Frost Troll and the War Banner) are each reached through the city, each foe shows its threat before it strikes. (check: shot and soak)
- [ ] The city scholar reads the scroll (fame and the family ring); the scroll, the sheathed Oldguard Blade and the War Banner open the Palace, where the Emperor sets the defence against the Army of the North; beating its waves and Warlord shows the victory screen. (check: shot and read)

- [ ] Producer: design the sounds `beg`, `shoo`, `coin`, `swing`, `shoot`, `bolt`, `hit`, `kill`, `hurt`, `die`, `pickup`, `full`, `equip`, `buy`, `forge`, `quest`, `fame`, `chest`, `rune`, `door`, `lunge`, `arrow`, `slam`, `boss`, `win`, `start`, `tab`, `talk`, `rustle`, `eat` in the SFX editor
- [ ] Producer: write the songs `title`, `town`, `forest`, `cave`, `boss`, `win` in the tracker

## Tasks

_The build plan: ordered tasks, each small enough for one agent turn, each with its own acceptance line._

- [x] T1: The pastel voxel world and its pieces: wire the kit's events (script tag, `assets/events-vocab.json`, `await Events.load()`, `Events.update()`, `Events.reset('game')`), `CFG.CONTROLS` with every action of "How it plays" read through it, the pastel palette, a seeded generator placing the town at the centre and forest trees, bushes, the river and bridge around it as voxel meshes, and the player as a voxel figure that walks with WASD and by click, the camera following; pieces `player`, `bush`, `passerby` in `js/pieces/` and `index.json`. (check: lint and shot)
- [x] T2: Town, begging and the smith: the baker, miller, elder, smith and passers-by in Puddlebrook; E begs (coin chance, cooldown, shoo), coins and gold HUD, the smith's shop (buy the Twig Sword), the sling firing pebbles at the mouse and the sword swing on attack; each townsperson, coin, pebble and the Twig Sword a piece. (check: soak)
- [x] T3: The bag and gear: 8 slots plus weapon, armour, ring and boots, the inventory screen (keyboard, mouse and touch, with a bot), equip / drop / sell, `full` when there is no room, the bag button and touch buttons on phones; armour, rings and boots as pieces with their stats. (check: shot phone)
- [x] T4: The forest's enemies: slime, thornwolf, goblin archer with arrows, each a piece with its telegraph (wolf crouch), drops (gel, elements, coins, berries), harder camps further from town, the player's hp, hurt and death to game over with fame saved as best; the bot fights them. (check: soak)
- [x] T5: Quests and fame: "!" givers, the baker's gel quest and the miller's ogre quest, the Bridge Ogre under the bridge with its slam ring and tusk drop, hand-ins paying gold and fame, the run saved on entering town, and Continue on the title restoring the run. (check: shot)
- [x] T6: The forge: the smith's recipe table in config.js, forging the Bramble Blade, Ember Edge and Moon Greatsword from elements and gold, each sword a piece with its damage, reach and swing time, and the sword drawn larger in the player's hand. (check: read)
- [x] T7: The cave: the cave mouth leading to a generated cave area, bats, chests with magic items, the rune-stone puzzle that opens the boss door, the Geode Golem (boulders, slam ring, shards at half hp, heart and magic-item drop), the elder's quest and the victory screen; music themes per place. (check: soak)
- [x] T8: A closer camera and on-screen aggro: CFG.STAGE.cam.view from 900 to 600 (the playing field about 50% larger on screen); a CFG share (0.7) of the half-view on the ground that caps every foe's sight (slime, thornwolf, goblin, bat, ogre, golem; a foe's own sight still applies when smaller), so foes start hunting only once they are well inside the screen; check the goblin's keep_at and the bot's ranges (slingAt, dodge, fightSeek, caveSeek) still make sense, and the HUD and touch buttons on a phone. (check: shot, shot phone and soak)
- [x] T9: The flat minimap: a top-down map in a HUD corner (its own size, corner and scale in CFG), drawn from the generated world: grass, the river and bridge, the town and its square, the cave mouth, the paths, the player as a dot with a facing tick; in the cave it shows the cave's chambers instead (or hides, if that reads better); sized to fit beside the hearts, gold and BAG button on a phone and clear of the quest list. (check: shot and shot phone)
- [x] T10: Fog of war on the minimap: a grid of explored cells (cell size and reveal radius in CFG) that clears around the player as they walk, the town clearing known from the start, unexplored cells drawn as soft pastel fog; the grid is kept in the saved run (compact, e.g. a bit string) so entering town and Continue keep it, a new run starts fogged; the cave has its own grid. (check: shot and read)
- [x] T11: Healing food as bag items: pieces `bread` (heal 1, 2 gold), `honey-bun` (heal 2, 4 gold) and `berry-pie` (heal to full, 9 gold), each stacking in one bag slot, with an `eat` reaction in its piece (heal through the existing Heal action, capped at max hp, `pickup`-like sound `eat`, one used up); the bag screen's EAT on the chosen food (Enter / E, a click or the EAT button on touch); eating at full health says "You're full" and keeps it; the bot eats when its hp is low and it carries food. (check: read and shot)
- [x] T12: The baker's bakery shop: the smith's shop scene made to serve a seller (its title, stock and its `buy` sent to that seller's piece); `CFG.BAKERY.stock` lists the three foods; after the gel quest is done, E on the baker opens THE BAKERY (buy only, no forge tab); before, the baker begs/quests as now and says the oven opens once the gels are brought; the baker's piece takes the gold and gives the food (`full` when no room); the bot visits the bakery when it has gold and no food; a Studio jump "The bakery" and ?at=bakery. (check: soak and shot)

- [x] T13: Well and begging's cost: the town well (landmark) as a piece: E heals to full for `price` 5 gold (Say a line, `well` sound; at full health or too poor it says so and takes nothing); a failed beg (refuse or shoo, in group-folk.js) costs the beggar `fame_loss` fame, fame may go negative and the HUD shows it; the bot never begs into negative fame for long. (check: read and shot)
- [x] T14: Tree shaking: a sword swing (or pebble) at a forest tree shakes it (a wobble in stage.js, `rustle`), and with a chance in its piece `tree` drops heart berries; the berry becomes bag food (group food, heal and stack in its piece) instead of healing on touch; each tree gives berries only once per visit (a cooldown). (check: read and shot)
- [x] T15: The quest log: a screen (Q on the keyboard, a QUESTS button by touch, with a bot) listing active quests with their progress and the completed ones (kept in the saved run), drawn in the bag screen's style. (check: shot and shot phone)
- [ ] T16: The big map: Tab (a CFG.CONTROLS action `map`, and a MAP touch button) opens a full-screen map of the current area drawn from the minimap's layers and fog, larger, with the player, the town, the bridge, the cave mouth and the quest givers' places marked; any key or tap closes it; a bot that opens and closes it. (check: shot and shot phone)
- [ ] T17: Hit points: the player's health becomes an integer pool (player piece `max_hp` about 30), every damage and heal value in the pieces (foes, foods, well, ring of mending) rescaled to match, the HUD hearts replaced by a bar with "hp n / max"; the save keeps it; the bot's eatAt and lastStand still work. (check: read, shot and soak)
- [ ] T18: Experience: each foe piece names its `xp`; a kill gives xp times a falloff by how many of that kind were killed (CFG.XP: falloff per kill, floor share), shown as an xp bar; levels at CFG.XP.levels thresholds; a level up adds max hp (CFG share plus strength's share), heals, plays `levelup` and shows a banner; saved in the run. (check: read and soak)
- [ ] T19: Attributes: charisma, strength, dexterity, intelligence on the player (start 1), a level-up screen (keyboard, mouse, touch, with a bot) spending the point; their effects through CFG.ATTR: charisma adds beg chance (enough reaches always) and guard leniency, strength adds sword damage and removes heavy armour's slow (armour pieces get `weight`), dexterity shortens swing time and widens reach, intelligence adds critical chance and critical damage (crits show a bigger number); a character panel in the bag screen. (check: read and shot)
- [ ] T20: Richer sound: js/sounds.js (after sfx.js in index.html) fills SFX.FALLBACK with layered, punchy sounds for every key the game plays (old and new: `eat`, `well`, `levelup`, `crit`, ...), leaving sfx.js alone; go through every piece and give each hit, death, pickup and use reaction a fitting PlaySound where one is missing, new keys named by the event. (check: lint and read)
- [ ] T21: The sealed bridge: while the Bridge Ogre lives, the bridge's far end and the river bank block the player (the ogre stands guard, a Say line when you try); its death opens the way (a `door`-like sound, a line from the miller); the bot's forest routes still work. (check: read and soak)
- [ ] T22: Areas and the Seaside: an area system like the cave's (an exit at a map edge leads to its own generated map, with its own fog grid, minimap, music theme `sea`, save and a way back); the first area is the Seaside on the side of town away from the bridge: sand, a pier, waves on the sea, crabs as a mild foe piece. (check: shot and soak)
- [ ] T23: Fishing at the Seaside (after @fishmonger's cast / bite / reel, adapted: no new scene, a fishing state on the pier): E at the pier's end casts with a power meter, a bite window, then a reel with a tension bar (hold to reel; full tension snaps); catches from a CFG table by power: fish pieces (minnow, sea bream, golden carp), junk (old boot, rusty can) and a pouch of gold; the smith buys fish and junk; the bot fishes a few times. (check: shot and soak)
- [ ] T24: The key to the city: once the ogre is dead, the baker hands the player the `city-key` (a quest item that does not take a bag slot, shown in the quest log), with a line about the city beyond the bridge. (check: read)
- [ ] T25: The City (Highcrest): an area across the bridge through the forest, walled, with four gates (south back to the forest, west, east and north to the outer areas, closed until their quests open them); spear guard pieces telegraph a spear thrust and block the gate without the key (a charisma roll lets a talkative player through); a city square, houses, its own music theme `city`. (check: shot and soak)
- [ ] T26: City shops: a city baker (more food: meat pie, elixir) and an armourer (a stronger armour, a ring and boots tier) using the shop scene's seller pieces, with their stock in CFG. (check: shot)
- [ ] T27: City quests, part one: three city-folk quest givers (pieces, each with its own item and reward), e.g. the guard captain (bring 5 scorpion stingers), the herbalist (bring marsh lilies) and the merchant (recover a stolen ledger from goblins); fame and gold on hand-in, shown in the quest log. (check: read and soak)
- [ ] T28: City quests, part two: two more city givers (e.g. the gravedigger: lay 8 ghosts to rest; the cartographer: walk to every outer area's far end), plus the city's gates opening as their areas are reached. (check: read and soak)
- [ ] T29: The Desert and status effects: a desert area through the city's west gate (dunes, cacti, bones); a status system on the player (poison: damage over time; desiccation: lower max hp until a drink or the well), shown as HUD icons; scorpion (tail-raise telegraph, poisons) and dust wraith (swirling telegraph, desiccates) pieces. (check: shot and soak)
- [ ] T30: The lakebed and the scabbard: a cracked old lakebed in the desert with a buried chest (dig with E) holding the `odd-scabbard`, a quest item whose note says it fits an old sword; the armourer says the sword lies in the marsh. (check: read and shot)
- [ ] T31: The Graveyard: an area through the city's east gate (headstones, dead trees, mist) with ghost (fades in before it touches), ghoul (crouches then leaps) and skeleton (raises its bow) pieces, plus goblins and wolves, and the catacomb entrance. (check: shot and soak)
- [ ] T32: The catacomb and the Skeleton King: a cave-like catacomb under the graveyard, the Skeleton King boss (bone throws, a summon of skeletons, a ground ring before its slam), dropping a magic ring (Ring of the Dead King) and the `sealed-scroll` quest item. (check: shot and soak)
- [ ] T33: The scholar: a city scholar piece who reads ancient tongues: bringing the sealed scroll, they read "the bearer of this scroll is destined for greatness", big fame, and they give their family ring (a ring piece with its own stat). (check: read and shot)
- [ ] T34: The Sunken Marsh: an area through the city's north-west way (bog water that slows, reeds, a drowned shrine) with bog frog (tongue telegraph) and will-o'-wisp (glows brighter before it darts) pieces; the shrine holds the Oldguard Blade, which with the scabbard in the bag becomes the sheathed Oldguard Blade (the best sword). (check: shot and soak)
- [ ] T35: The Frostpine Pass: an area through the city's north gate (snow, pines, ice that slides) with ice wolf (crouch-lunge) and the Frost Troll boss (ice ring slam, a thrown block) holding the War Banner of the northern watch. (check: shot and soak)
- [ ] T36: The Palace: a palace in the city whose guards admit the player only with the scholar's reading done, the sheathed Oldguard Blade and the War Banner; inside, the Emperor (a piece) gives the final challenge in a few lines. (check: shot and read)
- [ ] T37: The Army of the North: the final battle outside the north gate: waves of northern soldiers (shield raise telegraph), archers and a Warlord boss, a wave counter in the HUD; beating the Warlord shows the victory screen (moved here from the golem heart, which stays an elder quest for fame); the bot can reach it in a long soak or a ?at=army jump. (check: shot and soak)

## Log

_One line per build or review round: date, what was done, what the soak said._
- 2026-12-07 T1: seeded pastel voxel world (town and well at the centre, 5 houses, river with a bridge, dirt paths, cave mouth, groves and border trees, 46 bushes), voxel beggar walking by WASD (screen-up = away from the camera) and by click, camera follow, 2 strolling passers-by, speech bubbles; kit events wired (assets/events-vocab.json), CFG.CONTROLS read through js/controls.js; pieces player, passerby, bush (listeners proved in node: spawn sets hp 5 and says a line, use makes a passer-by talk, touch/use rustles a bush, hit 2 leaves hp 3, a hit to 0 goes to gameover). Lint ok; soak 60 s at 4x ok: true, no errors (title and play reached); shots show the forest, town, river and bridge.
- 2026-12-07 T2: Puddlebrook's smith (anvil, shop), baker, miller and elder stand at their doors and turn to face the player; E (or a click) on a townsperson begs (group-folk.js: coins at beg_chance, a polite no, or a shoo when asked inside beg_cooldown); coins hop out, roll to the player and add gold (HUD: gold and what is in hand); the smith's shop screen (keys, mouse, touch, with a bot) sells the Twig Sword for 8 gold; the sling throws pebbles at the pointer (Space / J, left button held, a click on a target, the FIRE button); the sword swings on attack (L, right click, the new SWORD touch button) with a trail, and a sword's hit may shake a coin out of a bush. Pieces baker, miller, elder, smith, coin, pebble, twig-sword, group-folk; listeners proved in node (beg gives a coin, too soon shoos, unlucky refuses; pickup adds 1 gold; buy poor names the price, buy rich leaves 2 of 10 gold and hands over damage 2 / reach 64; swing rustles a bush and drops a coin; a pebble rustles it but drops none; unarmed says so). Lint ok; soak 60 s at 4x ok: true, no errors (title, play, shop); the bot buys the sword at 12 to 21 s in node runs; shots show begging and the sword's swing.
- 2026-12-07 T3: the bag (js/bag.js): 8 bag slots plus weapon, armour, ring and boots; bought or picked-up gear is worn at once when its slot is empty, else goes in the bag, and with no room it stays on the ground and the player says so and plays `full`; the inventory screen (I, the BAG button by mouse or touch; arrows / taps choose, E or EQUIP wears or takes off, X or DROP drops, V or SELL sells to the smith in town; with a bot); the shop now sells the Twig Sword, Quilted Vest and Hopper Boots (each item's price in its piece); 2 pieces of lost gear lie in the forest each run; worn armour shows as a vest and boots on the figure. Pieces quilted-vest, shell-mail (armour), ring-of-sparks (bolts), ring-of-mending (heals on its timer), hopper-boots, dash-boots (double-tap dash), bolt, group-item; listeners proved in node (vest takes a hit of 1 down to 0.75; walking onto a ring wears it; full bag: pickup stays, `full` plays, smith refuses to sell; equip swaps vest and mail; take-off with a full bag refuses; drop leaves it on the ground; selling the 30-gold mail in town pays 15, outside town nothing; Ring of Mending heals 0.5 in 6 s; Ring of Sparks throws bolts of damage 3; a double tap with Dash Boots dashes at 760). The phone's FIRE / HIT / USE buttons hide on menus (they sat over the bag's SELL button), and the HUD is drawn 1.5x on touch screens. Lint ok; soak 60 s at 4x ok: true, no errors (title, play, shop, bag); phone shots show the HUD, BAG button and touch buttons inside the canvas, and the bag screen clear of them.
- 2026-12-07 T4: the forest's enemies (js/foes.js): 18 camps placed anew each run, harder further from town (CFG.CAMPS tiers: slimes near town, slimes and thornwolves from 750, wolf packs and goblin archers from 1000); a foe notices the player within its sight, hunts, gives up past its leash or when the player is in town, and never enters town. Slime hops in bursts and hurts on touch; thornwolf circles, then crouches (it drops low and a dashed pink line shows its lunge) and lunges straight; goblin archer keeps its distance, flees when you close in and shoots arrows. Hits flash and knock foes back, a bar shows a hurt foe's health, a death is a puff of cubes and fame (HUD star). Drops: gel, leafsteel, ember shard, moonstone (stack 5 to a bag slot, sell one at a time), coins, heart berries (heal). The player is hurt (screen shake, blinks safe for 0.9 s), dies at 0 hp to game over, which shows fame and best (saved via Game.setBest; the title shows the best). A click on a foe with a sword walks into reach and swings. The bot goes for the nearest foe on its side of the river, steps out of a crouching wolf's line, swings and slings. Pieces slime, thornwolf, goblin, arrow, gel, leafsteel, ember-shard, moonstone, berry, group-enemy; listeners proved in node against the real engine (slime hit 2 leaves hp 1 and knocks it back; killed: gel drop, 10-cube burst, +1 fame; touch takes 0.5, a second touch while blinking takes none; wolf timer at 500 does nothing, at 200 crouches 0.6 s then lunges 37 units; wolf touch takes 1; goblin timer at 300 shoots an arrow, at 600 none; the arrow takes 1; 6 gels stack 5+1; a berry heals 2 to 3; one gel sells for 1; hurt at 0.5 hp goes to game over with score = fame, best kept). Node runs of the bot: sword at 5 to 63 s, killed 10 to 43 foes, died at 67 to 253 s. Lint ok; soak 60 s at 4x ok: true, no errors, 54.7 fps (title, play, bag, shop; fame 14 in 60 s, so game over was not reached inside the soak). Shot shows slimes and a thornwolf pack round town.
- 2026-12-07 T5: quests and fame (js/quests.js): a "!" bobs over a townsperson with a quest to give and a "?" over one whose quest's things are in the bag; E on them gives the quest, hands it in, or begs as before (group-quest.js). The baker wants 5 gels (12 coins, 10 fame); the miller, once you carry a sword, wants the Bridge Ogre's tusk (30 coins, 30 fame); quests under way are listed top right with their count. The Bridge Ogre (ogre.js) wades in the river just below the bridge, plods after you, stops and raises its club while a pink ring fills on the ground, then slams (only who is still inside is hurt, the ground shakes); it drops the ogre tusk (ogre-tusk.js: a bag slot, the smith will not buy it) and 10 coins, and stays slain in the saved run. Walking into town saves the run ("Run saved"), as do pausing and each quest taken or handed in; death clears it. With a save the title shows CONTINUE (fame, gold, when) and NEW RUN (N); Continue rebuilds the same world from its seed with the gold, fame, health, bag, gear, quests, bosses slain and lost gear already found. Studio jumps: title, new run, the Bridge Ogre (also ?at=ogre), shop, bag, game over. Listeners proved in node against the real engine: baker offer -> use gives the quest (says the ask, `quest`, run saved); again with no gels it begs; the unarmed miller is locked and begs; 6 gels make the baker ready, hand-in leaves 1 gel, drops 12 coins, fame 0 -> 10; armed, the miller offers and takes the quest; ogre timer at 400 does nothing, at 100 starts a 0.9 s ring of 95; inside the ring hp 5 -> 3.5 with `slam`, outside no hurt; killed: tusk + 10 coins, slain [ogre]; the smith refuses the tusk (gold stays 0); hand-in fame 18 -> 48; entering town writes the save, a new run then Continue restores seed 4242, fame 48, the Twig Sword, the gel, both quests done and no ogre; death leaves no save. Node bot runs (3 seeds): both quests taken by 34 s, the gels handed in at 50 to 54 s, the ogre killed and the tusk handed in on 2 of 3 seeds, death at 85 to 116 s. Lint ok; soak 60 s at 4x ok: true, no errors, 57.6 fps (title, play, bag, shop). Shots: the slam ring filling under the player with the club raised and "!" over the baker and miller; on a phone the quest line moved below the corner buttons.
- 2026-12-07 T6: the smith's forge (js/forge.js, recipes in CFG.FORGE.recipes): the shop has SHOP and FORGE tabs (up / down or a tap switch; left / right or a tap choose; Space or FORGE forges). Bramble Blade = 2 leafsteel + 12 gold (damage 3, reach 76, swing 0.34 s), Ember Edge = 3 ember shards + 2 leafsteel + 25 gold (damage 4, reach 86, swing 0.38 s, glows), Moon Greatsword = 2 moonstone + 2 ember shards + 3 leafsteel + 45 gold (damage 6, reach 104, swing 0.5 s, each swing shakes the screen). Each card lists its elements, have/need, green when there are enough. Forging takes the elements and gold, puts the new sword in hand and the old one in the bag (it needs a bag slot, counting the slots the elements free), +5 fame, and saves the run. The sword in hand is drawn from its piece: grip, crossguard, a blade of its length and width and a tip, so forged swords show longer and broader; a blade rests tilted only as far as clears the ground, and the greatsword rests on the shoulder. The bot walks to the smith when it can forge, and the shop's bot forges. Jumps: the Studio's "The smith's forge", ?at=forge, ?at=<sword key>. Pieces bramble-blade, ember-edge, moon-greatsword; smith gains its `forge` listener. Listeners proved in node against the real engine: 5 gold and no leafsteel: the smith says "I need 2 leafsteel, 7 gold more", `shoo`, nothing changes; 2 leafsteel and 20 gold: Bramble Blade in hand (3 / 76 / 0.34), Twig Sword in the bag, gold 8, fame 3 -> 8, `forge`, 18 sparks, shake 4, run saved; asking again does nothing; a full bag whose elements free no slot: "Make room in your bag", `full`; when the elements empty a slot it forges and the old blade takes that slot; the Moon Greatsword's swing plays `swing` and shakes 3; Continue restores the Moon Greatsword; an armed bot with the elements walks to the smith. Lint ok; soak 60 s at 4x ok: true, no errors, 53.5 fps (title, play, bag, shop; the bot gathers no elements within 60 s, so forging itself was not reached in the soak). Shots: the FORGE tab with its three cards, and the Moon Greatsword resting on the beggar's shoulder in town.
- 2026-12-07 T7: the cave (js/cave.js): walking up to the forest's cave mouth goes in; the cave is its own area generated from the run's seed (far south of the forest on the same plane): an entrance chamber with a shaft of daylight (the way out), 2 chambers with bats and chests, the rune chamber and the boss chamber, joined by passages, walled by rock studded with pastel crystals, dark beyond. Bats swoop erratically and often flit away from a sword (dodge 0.5; a pebble or bolt always lands). Chests open with E: a magic item (what you lack first) and coins, and stay open in the saved run. The boss door's glyphs glow in turn in the order the three rune stones must be pressed (new each run); right ones light, a wrong one puts them out and wakes a bat; the third sinks the door. The Geode Golem (60 hp) rolls crystal boulders in straight lines, up close raises its fists over a filling slam ring, and at half health 4 crystal shards break off and circle it; it drops the golem heart, a magic item and 20 coins and stays slain. The elder's quest (after the miller's) wants the heart: 100 fame and the victory screen (fame, best, a new world next). Music per place: title, town, forest, cave, boss (in the chamber while the golem lives), win; game over stops it. The save keeps the chests opened and the door. The bot heads for the cave once armed with the elder's quest (over the bridge when needed), walks chamber to chamber, fights, opens chests, presses the runes in order, kills the golem, walks out and hands in the heart. Jumps: Studio "The cave", "The Geode Golem", "Victory"; ?at=cave, ?at=golem. Pieces cave-mouth, cave-exit, chest, rune, cavedoor, bat, golem, crystal-shard, boulder, golem-heart; elder joins the quest givers. Listeners proved in node against the real engine: the mouth takes the player in (`door`, cave music); a chest drops hopper boots and 4 coins, a second use nothing; right then wrong rune: all out, bats 5 -> 6, `shoo`, "The glow fades..."; in order: all lit, door open, its solid gone, `rune` x3 + `door`, shake 6, and the boss chamber is walkable (shut, it was not); golem timer at 400 rolls a boulder, at 100 a slam ring of 110 for 1 s, the slam inside takes 2; shards come once at half health and circle at 80; killed: heart, shell mail, 20 coins, +25 fame, shards crumble, slain [golem]; a sword misses a bat at random 0.1, a pebble lands; bat, shard and boulder each hurt; the way out puts the player 154 from the mouth (forest music); the elder is locked before the miller, then offers, takes the heart: +100 fame, `win`, the victory screen after 2.2 s; Continue keeps chest, door and golem. Node bot runs: from the cave entrance, 4 of 4 seeds won in 38 to 49 s; from a new run (900 s cap), seed 4242 won at 124 s (sword at 22 s, both quests, the cave, the golem), 3 seeds died first (one at the golem). Lint ok (the songs town, forest, cave, boss, win are the producer's); soak 60 s at 4x ok: true, no errors, 54.1 fps (title, play, bag, shop; the bot does not reach the cave inside 60 s). Shots with the bot playing (?bot=1&at=cave, &at=golem): the chambers, bats, an open chest, the rune stones, the door's glowing glyph, the golem's slam ring with its shards circling.
- 2026-12-07 review: 10 pass, 1 fail
- 2026-12-07 fix (review: the bot never reached game over): the begging bot pestered whoever it had just asked when nobody was ready, and each shoo restarted that one's patience; it now waits out each person's own beg_cooldown (+ CFG.BOT.begPad), so the Twig Sword comes at 5 to 29 s instead of up to 52 s. A wedged walk (between trees, on the bank) is now noticed on any walk, not only a fight, and takes a short detour to one side. Under a soak only (Test.soak), the bot makes a last stand: armed and past CFG.BOT.lastStand (0.4) of the soak, it charges the Bridge Ogre or the nearest wolves (over the bridge when they are across, round the cave mouth), swinging at whatever is in reach; past guardDown (0.6) it stops swinging, so a short soak still plays game over and the new run. Node harness: 150 of 150 soak runs (60 s) reach game over by 55 s, each after fighting (fame > 0 in all but 2); with no soak the bot plays as before (20 seeds, 200 s: mean fame 110, HEAD 119, none idle). Lint ok; soak 60 s at 4x ok: true, no errors, 53.5 fps (title, play, bag, shop, gameover; best 25).
- 2026-12-07 verify: soak 60 s at 4x ok, no errors (title, play, shop, bag, gameover; best 18), so the bot criterion is ticked. Added the jump ?at=wolf (and the Studio's "A thornwolf"; World.toWolf, CFG.WOLF_JUMP.stand) beside the thornwolf nearest town; shots show the wolves crouched with their pink lunge lines (?at=wolf), the ogre's ring under its raised club (?at=ogre) and the golem's ring (?at=golem), so the threat criterion is ticked.
- 2026-12-07 T8: the camera shows 600 units top to bottom instead of 900, so the field is 1.5x larger on screen; a foe notices the player only within CFG.FOE.aggro (0.7) of the ground from the player to the nearest screen edge (World.aggroR: 366 units on a 1280-wide screen, 280 at the narrowest 960), capping each piece's own sight (wolf 400, goblin 460, golem 420 now 366; slime 300, bat 320, ogre 340 unchanged), and it gives up at that capped sight x FOE.lose. Goblin keep_at 280 and the bot's ranges (slingAt 300, dodge 260, fightSeek / caveSeek walk to foes) still fit. Shots: desktop closer, phone HUD and touch buttons fit (in town the player can stand behind a house). Soak 60 s at 4x ok, no errors, reaches game over (best 22).
- 2026-12-07 T9: the minimap (js/minimap.js, CFG.MAP): a round map beside the hearts, gold and BAG button, turned with the camera so up on the map is up on the screen, showing 2200 units around the player. In the forest: grass, river, bridge, the town square and houses, the paths and tree dots (drawn once per world into a small picture), the well and the cave mouth; in the cave: the chambers and passages, the boss chamber ringed pink, the way out and the boss door. The player is a pink dot with a facing tick. Shots: desktop forest and cave, and phone (clear of the hearts, BAG button, quest list and touch buttons). Soak 60 s at 4x ok, no errors, reaches game over (best 31).
- 2026-12-07 T10: fog of war (js/fog.js, CFG.FOG): the forest and the cave each have a grid of 80-unit cells; those within 520 of the player (about what the screen shows) clear as they walk, the town clearing (+120) is known from the start, and the minimap covers unseen cells with soft lilac fog in the forest and the rock's own dark in the cave (a one-pixel-a-cell picture drawn smoothed, redrawn only when cells clear). The grids go into the saved run as '<w>x<h>:<base64 bits>' strings (forest 274 characters), so entering town, pausing and Continue keep them; a new run starts fogged; a string for a grid of another size is ignored. Proved in node (town known, walking reveals, save and load give the same cells, a new run fogged, a bad string ignored). Shots: forest desktop and phone, cave. Soak 60 s at 4x ok, no errors, reaches game over (best 21).
- review: 15 pass, 0 fail
- 2026-12-07 notes: the Twig Sword costs 3 gold (was 8). Death no longer clears the saved run: game over shows CONTINUE FROM SAVE (Space / Enter or a tap: back to the last save, with its fame, gold and when) and NEW RUN (N or a tap); with no save it begins again as before. The pause screen says "Game saved <when>" (pausing already saved). Victory still clears the save. node --check and lint ok; soak 60 s at 4x ok: true, no errors (title, play, shop, bag, gameover; best 34). The new game-over buttons are not yet seen in a screenshot (the bot was still alive in the 56 s shot).
- 2026-12-07 T11: healing food in the bag. Pieces bread (heal 1, 2 gold, stacks 5), honey-bun (heal 2, 4 gold, stacks 5), berry-pie (heal 99, so to full, 9 gold, stacks 3), drawn on the ground as a loaf, a glazed bun and a lattice pie; group-food.js holds the shared `eat` listener (at full health Tell "You're full" and keep it; else Heal by its heal, capped at max hp by the Heal action, sound `eat`, TakeItem one). Engine: World.isFood / eatAt (bag.js) emit `eat` with the slot and `full`; a new Tell action (message log, newest line shown on the bag screen). The bag screen: on food the first button reads EAT, E / Enter / a click or tap eat; it shows Health n of max. Bot: hurt to CFG.BOT.eatAt (0.5) with food, it opens the bag and the bag's bot eats (a bite each CFG.BOT.eatGap), then closes it. Jump: ?at=food and the Studio's "Food in the bag" (CFG.FOOD_JUMP). Vocab: subjects bread, honey-bun, berry-pie (groups item, food, pickup), event eat, action Tell. Proved in node against the real engine: at full health bread stays, "You're full", no sound; hp 2 bread -> 3 (`eat`, stack 2 -> 1); bun -> 5; bun at 4.5 -> 5 (capped); pie at 0.5 -> 5; a gel is not eaten; Enter on a bun eats it, Enter on a sword does nothing; the hurt bot opens the bag, eats bread (2 -> 3), stops above half health and closes the bag; a healthy bot does not open it. Lint ok; soak 60 s at 4x ok: true, no errors (title, play, shop, bag, gameover; no food is sold yet, so the soak's bot never eats: the bakery is T12). Shot ?at=food: the bag with Bread x2, Honey Bun and Berry Pie, EAT, "eat it: heals 1 heart", Health 2 of 5.
- 2026-12-07 T12: the baker's bakery. The shop scene now serves a seller (Game.go('shop', { seller, obj }); OpenShop opens the shop of whoever runs it): its heading, stock and forge tab come from the seller's piece (shop_title; stock names the CFG table: CFG.SHOP for the smith, CFG.BAKERY for the baker; forges yes only for the smith), `buy` goes to that seller with a new `room` field (World.fits: a free slot, its empty gear slot, or a stack of its kind with room). Gear stays one of each (OWNED); food can be bought again. The baker (opens_shop yes): with the gel quest done, E opens THE BAKERY (group-quest.js), the tag reads "E · Bakery"; before, the ask and the polite no say the oven opens once the gels are brought; the baker's own `buy` listener names the price, says the bag is full (`full`) or takes the gold and gives the food ("Fresh from the oven!", `buy`). Bot: armed, the bakery open, no food, room and gold for the cheapest, it walks to the baker; the shop's bot buys the dearest food it can afford, once, and leaves. Jumps: ?at=bakery and the Studio's "The bakery" (World.toBakery, CFG.BAKERY_JUMP). Vocab: buy gains the foods and room; baker and screen:shop say the bakery. Proved in node against the real engine: the baker offers (the ask names the oven), an unlucky beg while the quest is under way names it too, no shop; done: use opens the shop as baker, no forge, bread / honey bun / berry pie, THE BAKERY; 3 gold: pie refused ("That one is 9 gold, dear.", `shoo`), bread bought (gold 1), a second bread refused; full bag: the bun refused (`full`), bread joins its stack (gold 50 -> 48); the smith's shop still has its stock, title and forge; bot runs (3 seeds, 200 s): the bakery visited at 37 to 89 s buying a honey bun or a berry pie, the bot eats when hurt (2.5 -> 4.5) and one seed won. Lint ok; soak 60 s at 4x ok: true, no errors (title, play, shop, bag, gameover). Shot ?at=bakery: THE BAKERY with the three cards, prices 2 / 4 / 9, no tabs, BUY and LEAVE.
- review: 2 pass, 0 fail
- 2026-12-08 notes: the producers asked for the well, tree berries, fame lost to failed begs, a quest log, a Tab map, hit points, experience and attributes, richer sounds, a sealed bridge, the Seaside and fishing, the key to the city, the City and its quests, the Desert, Graveyard and catacomb, the scroll, two more areas (the Sunken Marsh and the Frostpine Pass, invented) and the Palace and Army of the North; too much for one run, so planned as T13 to T37 with their acceptance lines and a design section. Nothing built.
- 2026-12-08 T13: the well and begging's cost. The well (landmarks.js) is now a usable piece (price 5, prompt "Drink (5 gold)", its lines drink / full / poor): E at full health says "You're not thirsty." and takes nothing; with too little gold it says so (`shoo`) and takes nothing; otherwise Pay 5, Heal to full, `well` (a new sound key). Engine: World.well carries its radius, is spawned as 'well' and listed in usable(); a new state player.max_hp. group-folk.js: define('group:folk', { fame_loss: 1 }), a shoo or a polite no runs GiveFame -fame_loss; GiveFame's message shows "-1 fame" in CFG.PAL.fameLow and the HUD's star turns that colour below zero (game over and victory still score max(0, fame)). Bot: unarmed at or under CFG.BOT.fameFloor (-3) it stops begging and slings at the nearest foe on its side (botSlingForFame) until kills bring its fame back over. Jump ?at=well and the Studio's "The well" (CFG.WELL_JUMP: hp 2, 7 gold, fame -2). Proved in node against the real engine: at full hp nothing taken; 4 gold refused; hp 1 and 7 gold -> hp 5, gold 2, `well`; a refusal 0 -> -1 ("-1 fame"), a shoo -> -2, a coin beg leaves fame alone; the bot at -3 slung slimes, reached -2, begged again and went to the smith. node --check and lint ok; soak 60 s at 4x ok: true, no errors. Shot ?at=well: "E · Drink (5 gold)" over the well, ★ -2 in rose, two hearts.
- 2026-12-08 T14: tree shaking. Trees are things now: each keeps its radius, a wob and its index, and its trunk's solid remembers it. A sword swing finds the trees near the player (the solid buckets) and hits those in its reach and arc; a pebble (or bolt) that meets a trunk strikes that tree; both emit `hit` on 'tree'. Piece `tree` (js/pieces/tree.js: berry_chance 0.3, berries 1, regrow 90, shake_time 0.7): on hit it Rustles and plays `rustle`, then unless it gave berries less than regrow seconds ago, a throw of berry_chance drops its berries and starts the wait. Rustle on a tree adds it to World.shaken; Stage.shakeTree leans and sways its two instanced canopy blocks (CFG.STAGE.treeShake) and sets them back when the wob is spent. The heart berry is bag food now: slot bag, heal 1, stack 5, price 1, its pickup listener gone (group:item takes it up, group:food eats it); vocab: berry in groups item, food, pickup; new subject tree. The bot's targets are unchanged (it does not seek trees), but its swings and pebbles shake the ones they meet and it eats the berries it carries when hurt. Jump ?at=tree and the Studio's "A shaken tree" (CFG.TREE_JUMP: a lone tree away from town, a Twig Sword, two berries falling). Proved in node: a swing at a tree: wob 0.7, `swing,rustle`, a berry dropped; again 5 s later none; 100 s later another; an unlucky shake sways but drops none and starts no wait; a pebble shakes the trunk it meets and drops a berry; shaken trees settle after their time; 3 dropped berries walk into one bag slot (x3) and eating one heals 2 -> 3 (`eat`, x2 left). node --check and lint ok; soak 60 s at 4x ok: true, no errors. Shot ?at=tree (1 s): the tree's canopy leaning mid-shake, heart berries hopping out beside the player.
- 2026-12-08 T15: the quest log. Q (CFG.CONTROLS `quests`) or the new QUESTS button under BAG (mouse and touch; it turns green while a quest can be handed in) opens QUEST LOG over the paused world in the bag's style: UNDER WAY on the left, each quest a card with its title, who gave it and what it wants, a bar of how many the bag holds (n / need), its reward in gold and fame, and "Hand it in!" in green with a green border when ready; DONE on the right, a tick, the title and its fame; with none under way it says townsfolk with a ! have one. Up / down (or the ▲ ▼ buttons, shown only when the lists overflow) scroll; Q, Esc or CLOSE goes back to play. The lists come from World.questLog() (js/quests.js), read from World.quests, which the saved run already keeps. Bot: the play bot opens the log 8 s into a run and every 20 s after (CFG.BOT.questFirst, questEvery), not during a soak's last stand; the log's bot reads it 0.6 s (questLook) and closes it. Jumps: ?at=quests and the Studio's "The quest log" (World.toQuests: the baker's quest done, the miller's ready with the tusk, the elder's under way); forgePick names the panel and its CLOSE button; vocab subject screen:quests. Proved in node against the real engine: a new run's log is empty; the jump lists miller (1/1, ready) and elder (0/1) under way and the baker done; saved and continued, the same lists come back; Q opens it from play and closes it. Node bot runs, 10 seeds x 60 s: the log visited 0.7 s each run; game over inside 60 s on 7 of 10 seeds with the log and 8 of 10 without (the same seeds otherwise; about a quarter of runs already outlive a 60 s soak). Lint ok; soaks 60 s at 4x all ok: true with no errors (quests visited), but only 1 of 4 reached game over in 60 s, so the "reaches game over" line is not reliably shown by a 60 s soak. Shots: desktop and phone, ?at=quests, and the QUESTS button on a phone HUD clear of the minimap.

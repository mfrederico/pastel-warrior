// Every tuning number and switch in the game, with a comment saying what it does. The config editor (studio) reads this
// file and writes overrides to js/tuning.js, so keep the shape: `const CFG = {` ... `};`, top-level keys in CAPS, one
// comment above or beside each. A thing's own numbers (the player's speed, a bush's wobble) live in its piece file
// (js/pieces/<key>.js); CFG keeps what belongs to the whole game: the camera, the world and its generation, the controls.
const CFG = {
  W: 1280, H: 720, // the logical canvas (H is fixed; W follows the screen between W_MIN and W_MAX)
  W_MIN: 960, W_MAX: 1600,
  DEG: 0.017453292519943295, // radians in a degree: a sword's arc is given in degrees, the maths wants radians (not a tuning number)
  // the 2.5D stage (js/stage.js): sky colour, fog, and the isometric camera: its pitch (degrees down from level) and yaw
  // (degrees around), how far back it sits, how many world units it shows from top to bottom, and how fast it follows the player
  STAGE: { sky: '#f6eefb', fogNear: 2200, fogFar: 4200, cam: { pitch: 35, yaw: 45, dist: 2000, view: 600, follow: 6 },
    // the sword held at rest: how far down a blade tilts at most (radians), how high over the ground its tip stays (world units); a
    // blade this long or longer (a greatsword) rests on the shoulder instead, tilted up and back this much (radians)
    sword: { restDown: 1.1, clear: 26, shoulderAt: 56, shoulder: 2.1 },
    // the feet: how far over the ground's top a figure's soles stand (so they never share its surface and flicker), and how far round
    // its middle the ground is felt (the highest block within it is stood on: a dune, a snow drift, a flagstone)
    feet: { lift: 1, reach: 8 },
    // worn boots, on each leg (whose box is 8 wide and 16 long down from the hip): their size, how far forward (x) and down (y, the
    // top of the sole below the hip) they sit; a touch wider and lower than the leg, so no face of the boot lies on a face of the leg
    boot: { w: 11, h: 6.6, d: 10.6, x: 1, y: -16.4 },
    treeShake: { freq: 34, lean: 0.16, sway: 5 } }, // a shaken tree's canopy: how fast it sways, how far it tips (radians) and shifts sideways (world units)
  // the pastel palette every voxel is painted from (the Art direction: mint grass, lilac trunks, peach rooftops, baby-blue water)
  PAL: {
    fameLow: '#e07a9a', // fame below zero in the HUD, and a fame loss's message
    tell: '#ff8fb1', // a line told to the player (a food's "You're full"): the message log
    tellInk: '#b02e62', // the same line on the bag screen's light panel: dark enough to read without an outline
    grass: ['#bfe8c4', '#c8eecb', '#b4e2bc', '#cdeed2'], // the ground's cells, picked at random so the meadow is not flat
    path: ['#f5e2bd', '#f0d9b0'], plaza: ['#f8ead6', '#f3e1cb'], // the dirt paths and the town square
    water: ['#a8d8f4', '#b7e0f8'], bank: '#9fd1a9', // the river's cells, and the grass edge that drops into it
    trunk: ['#c9a7e0', '#bb98d6'], leaves: ['#9fdcb0', '#ffd1e0', '#dccbf5', '#b9ecc2', '#ffe4c4'], // tree trunks and their canopies
    bush: ['#a3dfb3', '#b2e8bf'], berry: '#ff9fbf', // bushes and the berries dotted on them
    wall: ['#fff4e4', '#fde9f0', '#eef6ff'], roof: ['#ffc6a5', '#ffb3c7', '#cdb8f2'], door: '#b48ab8', // town houses
    stone: ['#e3dcef', '#d6cde6'], cave: '#6d5b8f', // the well, the cave mouth's rocks and its dark doorway
    plank: ['#ecc9a0', '#e2bb8f'], rail: '#d6a87c', // the bridge
    skin: '#ffe0cc', hair: '#9b6f5c', beard: '#f4f0fa', // people
    coin: '#ffe58a', coinEdge: '#f2c95c', pebble: '#b9adc9', anvil: '#8f86a6', stallWood: '#c9a27c', stallTop: '#e8cfa8', hilt: '#a77b5c', swoosh: 'rgba(255,255,255,0.75)', item: '#e9d3a8', // coins, pebbles, the smith's anvil, the City's stalls (wood and counter top), a sword's grip, the swing's trail
    tunic: '#d8c6ae', patch: '#f6b6c9', legs: '#b7a3c9', // the player's patched beggar's clothes
    cavefloor: ['#d9cfe8', '#d1c6e3', '#ddd5ea'], rock: ['#a99cc2', '#9d90b8', '#b3a7ca'], crystal: ['#ffd1e0', '#bfe3ff', '#dccbf5', '#c8f2dc'], caveSky: '#3e3352', // the cave: its floor, its rock walls, the crystals in them, the dark beyond
    marble: ['#fbf3fa', '#efe3f3'], hallCarpet: ['#f08fb0', '#ea86a8'], hallWall: ['#e9def4', '#e0d3ee', '#efe6f8'], gold: '#ffd86b', palaceRoof: '#b8a2ee', palaceDark: '#5b4a73', royal: '#9d7fe0', // the Palace: its marble floor (checked), the carpet, its walls, gold trim, its roof, the dark of a doorway, royal purple cloth
    cataFloor: ['#cbc3d8', '#c3bad3', '#d2cbdd'], cataWall: ['#8f86a6', '#867c9e', '#9a91b0'], cataSky: '#2e2640', sarc: ['#d8d0e6', '#cfc6df'], candle: '#fff3c4', flame: '#ffd27a', throne: '#b9aed0', // the catacomb: its flagstones, its stone walls, the dark beyond, the sarcophagi, candles and their flames, the Skeleton King's throne
    sand: ['#fbeccc', '#f8e5bf', '#fdf1d8'], wetSand: ['#ecd7b4', '#e8d1ab'], sea: ['#9cd4f2', '#a7daf5', '#b2e0f7'], foam: '#ffffff', swell: '#d9f2ff', // the Seaside: its sand, the wet sand by the water, the sea, the foam and the swells
    rockSea: ['#d8d0e6', '#cfc5df', '#e2dcec'], sign: '#d6a87c', signBoard: '#fff4e4', // the Seaside's rocks; a signpost's post and its board
    dune: ['#ffe9c2', '#fde3b4', '#fff0d2'], flat: ['#f1d6b0', '#ecd0a8', '#f4dcb8'], crack: '#d9b98f', desertRock: ['#e8c9a8', '#dfbe9c', '#efd3b6'], // the Desert: its dunes, its baked flats, their cracks, its rocks
    cactus: ['#9fd8a8', '#8fcf9f', '#aee0b4'], cactusFlower: '#ff9fc4', bone: '#fff8ec', boneShade: '#eadfce', // a cactus, the flower on its top; bones lying in the sand
    lakebed: ['#d6bfc0', '#cfb6b8', '#dcc7c6'], salt: ['#ffffff', '#f8f4f6'], lakeCrack: '#a98d93', reed: ['#d9c49a', '#cdb68a'], boat: ['#c9a27c', '#b98f6a'], mound: '#e9cfa4', // the Desert's old lakebed: its dried clay, the white salt crust of its old shore, the deep cracks, dead reeds, the stranded boat, the mound over the buried chest
    moss: ['#c6d8c3', '#bfd2bd', '#cddfca', '#c2d0c6'], lane: ['#ddd6e5', '#d4ccdf'], plot: ['#c4b7a4', '#bcae9a'], headstone: ['#cfc8dc', '#c3bad3', '#d9d3e4'], stoneMoss: '#a9c4a6', // the Graveyard: its mossy grass, the gravel lane, the earth of the plots, the headstones and the moss on them
    deadWood: ['#a596b3', '#9a8aa8'], crypt: ['#c8c0d8', '#bcb3cf'], cryptDark: '#3b3150', grate: '#6d6480', mist: '#ffffff', // dead trees' bare wood, the catacomb's stone, its dark doorway and iron grate, the mist
    peat: ['#a9c3a0', '#a2bd9a', '#b0c9a6', '#9fb897'], bog: ['#8fb3a8', '#88ad9f', '#95b8ab'], bogShine: '#c9e6dc', reed: ['#b7c98a', '#a9bd7c', '#c4d494'], reedTop: '#9a7f6a', willow: ['#9cc49a', '#a9cfa3', '#93bb90'], willowWood: '#8d7b8f', lilyPad: '#8fc98c', shrine: ['#c9cfd6', '#bcc3cc', '#d3d8de'], shrineMoss: '#9fc29a', // the Sunken Marsh: its peat, bog water and the shine on it, reeds and their brown heads, willows' leaves and wood, lily pads, the drowned shrine's stone and the moss on it
    snow: ['#fbfcff', '#f4f6fd', '#eef1fa', '#f8f4fc'], track: ['#e3e6f2', '#dcdfee'], ice: ['#cfe7f7', '#c4e0f4', '#d8ecf9'], iceShine: '#ffffff', pine: ['#8fbfae', '#86b5a5', '#9acab8'], pineWood: '#9a8a8f', snowRock: ['#c9c6d8', '#bdbace'], tower: ['#d6d3e4', '#cbc7db', '#dfdcea'], towerDark: '#6d6480', // the Frostpine Pass: its deep snow, the packed track, the ice and the shine on it, pines and their trunks, its snowy rocks, the ruined watchtower's stone and its doorway
    field: ['#c6e6b4', '#bfe0ad', '#cbe9ba', '#b8d9a7'], fieldRoad: ['#cbb7a6', '#c2ad9c'], mud: ['#b39f96', '#a99489'], stake: ['#b48a6a', '#a57d60'], tent: ['#e8dfee', '#dcd2e6'], tentStripe: '#8fa3c8', standard: '#5b6f9e', fire: '#ffb070', // the North Gate's field (js/army.js): its trampled grass, the muddy road, mud, the barricades' stakes, the army's tents and their stripe, the Warlord's standard, a campfire's glow
    cobble: ['#e6e0ee', '#ddd6e8', '#ebe5f2'], square: ['#f6eaf2', '#efe0ec', '#f9eff5'], yard: ['#d3f0d6', '#c9ebcd'], // the City: its streets and roads, its square, the gardens between the houses
    cityWall: ['#efe6f7', '#e6dcf0', '#f3ecfa'], cityRoof: '#cdb8f2', portcullis: '#8f86a6', gateWood: '#c9a27c', fountain: '#d6cde6', // the City's walls (and towers, under their roofs), a shut gate's bars and doors, the fountain's stone
    glyph: ['#ff9fc4', '#9fdcb0', '#ffe58a'], // the three rune stones' glyphs (and the door's), in rune order 0, 1, 2
    folk: [['#ffc9a8', '#8fb8de'], ['#c2e5ff', '#e8a7c0'], ['#e5d4ff', '#a4c99a'], ['#fff1a8', '#c79ad6']], // passers-by: tunic and legs pairs
  },
  // the world, generated anew each run from a seed: a square map (world units, centred on the town), cut into voxel cells
  WORLD: {
    size: 3200, cell: 40, depth: 10, // map side; a ground cell's side; how tall a ground block is
    townR: 300, plazaR: 230, houses: 5, houseRing: 200, houseGap: 0.45, // the town clearing, its square, how many houses and where; houseGap (radians) keeps the path out of a house
    houseW: 96, houseD: 84, houseH: 62, // a house's size
    wellR: 26, // the well in the middle of the square
    riverMin: 620, riverMax: 900, riverW: 150, riverAmp: 140, riverFreq: 0.0021, waterDrop: 7, // the river: how far east or west of town, its width, its bends, how far its water sits below the grass
    bridgeSpan: 500, bridgeW: 90, bridgeOver: 50, // the bridge: how far north or south it may be placed, its width, how far it reaches past each bank
    pathW: 70, // the dirt paths' width
    caveDist: 1150, caveR: 70, caveClear: 160, // the cave mouth: how far from town, how big, how much room is kept around it
    groves: 34, groveR: 230, grovePer: 9, scatter: 120, border: 6, treeGap: 46, treeR: 18, // trees: groves of trees, loose trees, rows of trees at the map's edge, the room between trunks, a trunk's solid radius
    treeSize: [0.8, 1.35], // a tree's random size
    bushes: 46, bushGap: 60, bushNearTown: 120, // bushes: how many, how far apart, how far from town they may grow
    folk: 2, folkRoam: 170, folkStand: 30, // folkStand: how far in front of their door the smith, baker, miller and elder stand // passers-by in town and how far from the square's centre they wander
    solidCell: 120, // the size of the buckets solid things are sorted into, so a collision test looks at a few
    folkWait: 3, // the longest a passer-by stands about before the first stroll (seconds)
    seeds: 1000000000, // how many different worlds a seed can pick from
    tries: 30, // how many times the generator tries a spot before giving up on a thing
  },
  // speech bubbles over people's heads: how long they stay (seconds) and how big their text is
  SAY: { time: 2.6, size: 17 },
  // the HUD (the hit point bar, gold, what is in hand, the BAG button): touch is how much bigger it is drawn on a touch screen;
  // armyW, armyY, armyH: the battle's plate at the top middle (the wave counter: js/army.js), armyBoss its height with the Warlord's health
  // bar; armyBack, armyTitle, armyText its back and words, armyBar the Warlord's health
  // xpY, xpH: the experience bar's top and height (under the hit point bar, as wide), xpBack, xpColor and xpText its groove, fill and "lv n" words, xpSize their size;
  // hpX, hpY, hpW, hpH: the hit point bar's top-left corner, width and height (HUD units); hpLow: the share of the most hit points
  // under which the bar turns hpLowColor; hpBack, hpColor and hpText are its groove, its fill and its "hp n / max" words
  HUD: { armyW: 380, armyY: 14, armyH: 58, armyBoss: 78, armyBack: 'rgba(74,58,102,0.6)', armyTitle: '#ffffff', armyText: '#f4ecfb', armyBar: '#e8607f', touch: 1.5, xpY: 42, xpH: 13, xpSize: 11, xpBack: 'rgba(74,58,102,0.4)', xpColor: '#c9a2ff', xpText: '#ffffff', hpX: 20, hpY: 16, hpW: 164, hpH: 24, hpLow: 0.3, hpBack: 'rgba(74,58,102,0.55)', hpColor: '#ff8fb1', hpLowColor: '#e0607f', hpText: '#ffffff',
    statusX: 344, statusY: 34, statusR: 15, statusGap: 46, statusText: 13, poison: '#9fdc7a', poisonDark: '#5f9a4a', dry: '#f0c48a', dryDark: '#b0804a' }, // statusX, Y: the first status icon's middle (right of the minimap), statusR its size, statusGap the step to the next; poison, dry: each icon's colour and its glyph's
  // experience (js/quests.js giveXp): a kill gives its foe's xp times falloff for each one of its kind killed before, never under floor of it
  // (and never under 1); levels: the experience (from the run's start) at which level 2, 3, ... begin; a level up adds hp to the most hit
  // points plus strHp for each point of strength; banner: how long (seconds) the "Level n!" banner shows, bannerSize its letters; color: the "+n xp" line
  XP: { falloff: 0.85, floor: 0.25, levels: [20, 50, 95, 155, 235, 340, 480, 660, 900, 1200], hp: 4, strHp: 1, banner: 2.5, bannerSize: 54, color: '#c9a2ff' },
  // the attributes (js/attrs.js): what each point above 1 does. strDamage: sword damage added; dexSwing: the share cut off the swing
  // time (never under swingMin of it), dexReach: reach added; crit: the chance of a critical hit at intelligence 1, intCrit what each
  // point adds (never over critMax), critMul: what a critical hit multiplies the damage by, intCritMul what each point adds; beg: what
  // each point of charisma adds to a beg's chance (enough points make every beg land), guard: what it adds to a guard's leniency (0 to 1);
  // wait: seconds the level-up screen ignores keys and taps (so a press meant for the fight does not spend the point)
  ATTR: { strDamage: 1, dexSwing: 0.08, swingMin: 0.5, dexReach: 6, crit: 0.05, intCrit: 0.05, critMax: 0.6, critMul: 1.5, intCritMul: 0.25, beg: 0.1, guard: 0.15, wait: 0.5 },
  // the sword's hit numbers over a foe: how long one shows (seconds), how far above the foe it starts (lift) and rises (rise), its size
  // and colour, and a critical hit's
  POP: { time: 0.8, lift: 10, rise: 40, size: 20, color: '#ffffff', critSize: 34, critColor: '#ffcf4a' },
  // fog of war (js/fog.js): cell is a fog cell's side (world units); reveal how far round the player the fog clears (about the ground the screen shows round the player); townPad how far
  // past the town clearing is known from the start; cavePad the room kept round the cave's chambers in the cave's grid
  FOG: { cell: 80, reveal: 520, townPad: 120, cavePad: 200 },
  // the minimap (js/minimap.js), a round map in the HUD: x, y its top-left corner and r its radius (HUD units, scaled like the HUD);
  // span: how many world units it shows across; px: pixels per ground cell in its picture of the forest; dot, tick, tickLen, ring,
  // border: the player's dot radius, its facing tick's width and length (in dots), outlines and the frame (HUD units);
  // treeDot, wellDot, doorDot: how big a tree, the well and the boss door are drawn (a share of their own size); then its colours
  MAP: { x: 196, y: 14, r: 64, span: 2200, px: 2, dot: 4, tick: 2.5, tickLen: 2.6, ring: 1.5, border: 3, treeDot: 1.6, wellDot: 1.6, doorDot: 0.6,
    grass: '#bfe8c4', path: '#f0d9b0', plaza: '#f8ead6', water: '#9fd3f2', bridge: '#d9ac7e', tree: '#8fcf9f', house: '#ffb3c7', well: '#a8d8f4',
    caveMouth: '#6d5b8f', caveEdge: '#ffffff', edge: '#efe6f7', rock: '#3b3150', floor: '#cfc3e6', boss: '#ff8fb1', exit: '#fff3b0', door: '#8a6fb3',
    sand: '#f8e5bf', wetSand: '#e8d1ab', sea: '#8fcdee', pier: '#d9ac7e', seaRock: '#cfc5df', sign: '#ff9fc4', // the Seaside on the maps; sign: a signpost (a way to another place)
    street: '#e2dbec', cityWall: '#b9aed0', gateShut: '#a77b5c', fountain: '#9fd3f2', // the City on the maps: its streets and square, its walls, a shut gate, the fountain
    dune: '#fdebc8', flat: '#ecd0a8', cactus: '#8fcf9f', desertRock: '#dcbc9a', // the Desert on the maps: its dunes, its baked flats, its cacti and its rocks
    moss: '#c3d6c0', lane: '#d9d2e2', plot: '#b9ae9e', grave: '#a99cc2', deadTree: '#9a8aa8', crypt: '#8f86a6', // the Graveyard on the maps: its mossy grass, the gravel lane, the plots, the headstones, dead trees and the catacomb
    lakebed: '#d6bfc0', salt: '#ffffff', dig: '#a77b5c', // the old lakebed on the maps: its clay, its salt shore, the buried chest's mound (until dug up)
    peat: '#a9c3a0', bog: '#86aa9f', willow: '#7fae7c', shrine: '#d3d8de', // the Sunken Marsh on the maps: its peat, its bog water, the willows, the drowned shrine
    snow: '#f6f7fd', track: '#dcdfee', ice: '#bfe0f5', pine: '#86b5a5', snowRock: '#b9b5cb', tower: '#8f86a6', // the Frostpine Pass on the maps: its snow, the track, the ice, pines, rocks, the ruined watchtower
    field: '#c6e6b4', fieldRoad: '#cbb7a6', mud: '#b39f96', stake: '#a57d60', tent: '#dcd2e6', // the North Gate's field on the maps: its grass, the road, mud, the barricades, the army's tents
    marble: '#f4ecf6', carpet: '#f08fb0', hallWall: '#5b4a73', palace: '#c9b6f2', column: '#d6cbe6', // the Palace on the maps: the hall's marble floor, its carpet, its walls; the palace on the City's map; the hall's pillars
    cataFloor: '#bdb4cc', cataWall: '#3b3150', sarc: '#d8d0e6', // the catacomb on the maps: its floor, its walls (the dark the rock is), its sarcophagi
    fog: '#efe6f7', caveFog: '#3b3150', // the fog over what has not been seen yet: pastel in the forest, the rock's own dark in the cave
    player: '#ff6f9f', playerEdge: '#ffffff', frame: 'rgba(255,255,255,0.9)' },
  // the big map (Tab, js/minimap.js drawBig): pad, top, foot: the room left round the map, above it (the heading) and under it (the key); touchTop: the top on a touch screen (below the kit's corner buttons),
  // canvas units; dot: the player's dot, times the minimap's; pin, stem: a quest giver's flag (its radius, how high it stands); label: a place name's size; round, frame: the panel's corners and border; wait: seconds open before a key closes it; active: a quest giver's pin while their quest is under way; shade: the screen behind
  BIGMAP: { pad: 30, top: 70, touchTop: 110, foot: 44, dot: 2.2, pin: 8, stem: 18, label: 17, round: 18, frame: 3, wait: 0.25, active: '#c9b6ff', shade: 'rgba(80,60,110,0.6)', town: '#6b5a86', place: '#7d6b99', caveLabel: '#fff3b0', done: '#c2b6d6' }, // town, place, caveLabel: the names of Puddlebrook, the other places and the cave's way out; done: a giver's flag once their quest is done
  // the player's walk: how near a clicked spot counts as reached, and how near a thing must be to use it with E (world units)
  WALK: { reachIn: 0.7, arrive: 10, use: 70, pick: 2.2, stuck: 0.2, turn: 5, holdFire: 0.25, doubleTap: 0.28, tapMin: 0.5, tapSame: 0.7 }, // reachIn: how far into the sword's reach a click on a foe walks before it swings (a share of the reach); doubleTap: the most seconds between two taps of a direction that make a dash (Dash Boots); tapMin: how far the stick or keys must push to count as a tap; tapSame: how alike the two taps' directions must be (cosine); turn: how fast the townsfolk turn to face you; holdFire: how long the left mouse button is held before it starts slinging (a quick click walks); pick: how many of a thing's radii a click may land from it and still pick it; stuck: a walker that covers less than this share of its step gives up the walk
  // the autopilot (soak tests): how long it walks toward each waypoint before picking another, and how near counts as reached
  BOT: { fishCasts: 2, fishGuard: 180, castPower: [0.3, 0.95], hookAt: 0.2, reelSafe: 0.7, seaStay: 9, seaSeek: 900, fameFloor: -3, eatAt: 0.5, eatGap: 0.4, caveSeek: 560, caveLine: 0.35, chestNear: 50, runeWait: 0.6, leg: 7, near: 40, useEvery: 0.8, coinSeek: 260, begPad: 0.5, slingAt: 300, bushTime: 2.5, bagEvery: 12, questEvery: 20, questFirst: 8, questLook: 0.6, mapEvery: 25, mapFirst: 14, mapLook: 0.6, fightSeek: 2400, dodge: 260, stuck: 1.5, stuckMove: 24, skip: 8, detour: 90, detourTime: 0.6, caveAvoid: 180, ringPad: 2, ringOut: 3, lastStand: 0.4, guardDown: 0.6, brave: ['ogre', 'thornwolf'], cityStay: 14, cityTalks: 3, chartStay: 25, trollStay: 70 }, // trollStay: how long (seconds) at most the bot stays in the Frostpine Pass while the Frost Troll lives; // chartStay: after its seaStay, how many seconds at most the bot spends walking to the Seaside's far-end cairn to chart it before it heads back; cityStay: seconds the bot spends at the City before it walks back out; cityTalks: how many times it tries talking a guard round without the key; fishCasts: casts the bot makes off the pier each visit to the Seaside, unless a crab is within fishGuard; castPower: the meter's range it locks in (lowest, highest); hookAt: seconds into a bite before it hooks; reelSafe: the tension at which it lets go of the reel; fameFloor: at or under this fame, the unarmed bot begs only from the likeliest givers (each failed beg costs fame) until the sword's kills win it back; eatAt: the share of its most health at or under which the bot eats food it carries; eatGap: seconds between two bites; lastStand: under a soak, the share of its seconds after which an armed bot stops dodging and charges the brave foes (the nearest first) so the soak sees game over; guardDown: the share after which it stops swinging too; caveAvoid: how near the cave mouth's centre it walks round it instead of in (the last stand stays in the forest); caveSeek: how far in the cave it goes for a foe; caveLine: how far off the passage to the next chamber (a share of the passage's width) before it goes back to its chamber's centre first; chestNear: how near a chest it walks before opening it; runeWait: how long between two rune presses; ringPad: how many of its radii outside a slam ring still counts as in it, ringOut how far past the ring it walks to; fightSeek: how far it goes for a foe; dodge: how near a crouching wolf before it steps aside; stuck: how often (seconds) it checks it is getting somewhere, stuckMove how far it must have gone, skip how long (seconds) it then leaves that target alone, detour how far to one side it steps to get unstuck and detourTime for how long; coinSeek: how far it goes for a coin; begPad: how long past someone's own beg_cooldown before it asks them again (sooner gets a shoo); slingAt: how near a bush before it slings at it; bushTime: how long it swings at one bush; bagEvery: how often it opens the bag; questFirst: seconds into a run before its first look at the quest log, questEvery how often after, questLook how long it reads it before closing; mapFirst, mapEvery, mapLook: the same for the big map (Tab); seaStay: once a run, armed and with nothing else to do, it walks to the Seaside and fights crabs for this many seconds (or till none is within seaSeek), then walks back
  // coins and other pickups popping out of a thing: how far they hop (near to far), the spread of their fan (radians), how long a hop
  // takes and how high it goes, their fall, spin and how fast they roll to the player once inside their magnet
  // the name tag over a thing on the ground (hovered, or the one E would pick up): how high above it, its font, padding, height, corner and colours
  // How gear looks as a thing of its own (on the ground, later in the bag): a sword is its piece's length x sword and width x swordWide,
  // its grip hilt long (pommel the knob's size); a ring is ring x the item's radius tall, in a band of colour band, its stone stone x the
  // ring's height and glowing stoneGlow; armour is a chestpiece chest x the radius, its shoulders, belt and collar trim (a piece's trim
  // wins); boots are a pair set apart, their cuffs cuff and soles sole; glint is the white spark on a stone or plate
  ITEM_LOOK: { sword: 0.55, swordWide: 0.8, hilt: 7, pommel: 3.5, ring: 0.9, band: '#e9c46a', stone: 0.75, stoneGlow: 0.35, chest: 1.0, trim: '#a77b5c',
    collar: '#6d5b8f', cuff: '#fff4e6', sole: '#6d5b4a', apart: 0.6, glint: '#ffffff' },
  // an item's still picture in the bag and the shops (Stage.icon): drawn once on a size x size canvas, looked at from pitch degrees above and
  // yaw degrees round (a three-quarter view), dist back (any value past the model), with pad of room round the model's widest; drawn with
  // a soft shadow (shade, blurred shadeBlur pixels) so a pale thing still stands out from a pale slot
  ICON: { size: 96, pitch: 32, yaw: 35, dist: 600, pad: 1.12, shade: 'rgba(51,38,77,0.55)', shadeBlur: 4 },
  ITEM_TAG: { h: 34, font: 'bold 14px "Trebuchet MS", sans-serif', pad: 8, tall: 22, round: 8, ink: '#ffffff', hover: 'rgba(107,90,134,0.85)', reach: 'rgba(214,107,150,0.9)' },
  // selling from the bag: besides anywhere in the town or the City, within near of a smith or an armourer
  SELL: { near: 220 },
  DROP: { near: 30, far: 60, fan: 0.9, hop: 0.45, height: 40, gravity: 700, spin: 5, roll: 320 },
  // the smith's shop: what it sells, in the order shown (each a piece; its price is the smith's)
  SHOP: { stock: ['twig-sword', 'quilted-vest', 'hopper-boots'] },
  // the baker's bakery (open once the gel quest is done): the food it sells, in the order shown (each a piece; its price is the baker's)
  BAKERY: { stock: ['bread', 'honey-bun', 'berry-pie'] },
  // Highcrest's stalls (js/city.js), each a seller's piece: the city baker's food and the armourer's gear, in the order shown (each a
  // piece; its price is the seller's). Three at most fit the shop's panel
  CITY_BAKERY: { stock: ['honey-bun', 'meat-pie', 'elixir'] },
  ARMOURY: { stock: ['knight-plate', 'ring-of-warding', 'wind-greaves'] },
  // where the City's sellers stand (see givers above for its quest givers): sellers in order (the first west of the fountain, the next east), each spread from the square's middle
  // across and back toward its north side, facing south (toward the gate the player comes in by); stallBack how far behind them their
  // stall stands and stallR how wide it is solid, stallW its width, stallD its depth and stallH the height of its awning
  // givers: the City's quest givers, each [key, east, south of the City's middle]: the guard captain and the merchant either side of the
  // square's south part, the herbalist on its north street, beyond the stalls, the gravedigger on its east street (toward the Graveyard's
  // gate) and the cartographer on its west street
  CITY_FOLK: { givers: [['guard-captain', -160, 150], ['merchant', 160, 150], ['herbalist', 0, -200], ['gravedigger', 200, 10], ['cartographer', -200, 10], ['scholar', 80, 225]], sellers: ['armourer', 'city-baker'], spread: 150, back: 120, stallBack: 40, stallR: 24, stallW: 96, stallD: 34, stallH: 64 },
  // the Studio's jumps "The scholar" and "The scroll read" (?at=scholar, ?at=scholarread): how far in front of the scholar the player stands
  SCHOLAR_JUMP: { stand: 50 },
  CITY_SHOP_JUMP: { gold: 160, stand: 50 }, // the Studio's jumps "The armoury" and "The Highcrest oven" (and ?at=armoury, ?at=citybakery): the gold in hand and how far in front of the seller the player stands
  BAKERY_JUMP: { gold: 20, stand: 50 }, // the Studio's jump "The bakery" (and ?at=bakery): the gold in hand and how far in front of the baker the player stands
  // the smith's forge: each recipe is a sword (its piece holds its damage, reach and swing time) forged from the elements it needs
  // (element key: how many, taken from the bag) and gold; shown on the shop's FORGE tab in this order. Forging puts the new sword in
  // hand and the old one in the bag
  FORGE: { recipes: [
    { sword: 'bramble-blade', gold: 12, needs: { leafsteel: 2 } },
    { sword: 'ember-edge', gold: 25, needs: { 'ember-shard': 3, leafsteel: 2 } },
    { sword: 'moon-greatsword', gold: 45, needs: { moonstone: 2, 'ember-shard': 2, leafsteel: 3 } },
  ] },
  // the bag: how many slots it has (gear worn is apart: weapon, armour, ring, boots); the most damage worn armour can take away
  // (a share, 0 to 1); how often (seconds) each worn item hears its timer (the Ring of Mending counts these)
  BAG: { slots: 8, armourCap: 0.8, tick: 1 },
  // lost gear lying in the forest at the start of a run: how many, how far from town at least, and what it may be
  LOOT: { count: 2, minDist: 700, lost: ['ring-of-mending', 'ring-of-sparks', 'dash-boots', 'shell-mail'] },
  // the forest's enemy camps, placed anew each run: how many, how near town the nearest may be, the room between two camps, how far a
  // camp's foes stand from its centre, and how far a foe follows the player from its camp before it turns back. Each tier's foes
  // ([key, fewest, most]) are used from its dist (world units from town) outward: harder camps further from town
  CAMPS: { count: 18, minDist: 430, gap: 240, spread: 70, leash: 420,
    tiers: [{ dist: 0, foes: [['slime', 2, 3]] }, { dist: 750, foes: [['slime', 1, 2], ['thornwolf', 1, 2]] }, { dist: 1000, foes: [['thornwolf', 2, 3], ['goblin', 1, 2]] }] },
  // how every foe moves (each foe's own speed, sight and timings are in its piece): lose is how many of its sight away the player
  // must get before it gives up; homeNear is how near its camp counts as back home; stroll is the share of its speed it ambles at,
  // rest the longest it stands about (seconds); townPad keeps foes this far outside the town; knock is how long a knock-back lasts
  // (seconds); hopH is how high a slime's hop goes; flee is how much faster an archer runs away than it walks; strafe is the share
  // of its speed it sidesteps at; flash is how long a hit foe flashes (seconds); hurtBlink is how fast the hurt player blinks; slamAfter is
  // how long (seconds) a slam's blow holds the club down before the foe moves again; slamDust is how many cubes of dust it throws up
  // the Bridge Ogre's lair: how far downstream of the bridge it stands in the river, and how far from the river's middle toward the
  // town's bank (a share of the river's width), so it can be reached from the bank and the bridge
  // the sealed bridge: while the guard (the Bridge Ogre) lives, no one but a wader gets onto the bridge's far part; gate is where it
  // starts, as a share of the half-bridge past its middle (0 the middle, 1 the far bank); sayEvery is the fewest seconds between two of
  // the guard's warnings when the player pushes against it. The way back from the far side is never shut (a cave over the river)
  SEAL: { guard: 'ogre', gate: 0.2, sayEvery: 2.5 },
  LAIR: { below: 40, toBank: 0.25, stand: 90 }, // stand: how far up the bank the Studio's jump to the ogre puts the player
  TREE_JUMP: { away: 500, clear: 140, stand: 46, berries: 2 }, // the Studio's jump "A shaken tree" (and ?at=tree): how far from town the tree is at least, how far its nearest other tree (a lone tree, so the player is not hidden in a grove), how far south of it the player stands, and the berries that fall
  WELL_JUMP: { hp: 12, gold: 7, fame: -2, stand: 50 }, // the Studio's jump "The well" (and ?at=well): the player's health, gold and fame (below zero, to show it), and how far south of the well they stand
  // the Studio's jump "Items on the ground" (and ?at=items): one of each look laid out on the Seaside's sand in rows of cols beside the player, gap apart, to see
  // every item's own model (T45)
  ITEMS_JUMP: { items: ['twig-sword', 'ember-edge', 'moon-greatsword', 'sheathed-oldguard-blade', 'ring-of-mending', 'ring-of-sparks', 'ring-of-the-dead-king',
    'quilted-vest', 'knight-plate', 'hopper-boots', 'wind-greaves', 'bread', 'berry-pie', 'sea-bream', 'odd-scabbard', 'sealed-scroll', 'war-banner', 'city-key'], cols: 6, gap: 46, ahead: 170 },
  NAMES_JUMP: { items: ['ring-of-the-dead-king', 'odd-scabbard', 'sheathed-oldguard-blade', 'war-banner', 'bread', 'bread'] }, // the Studio's jump "Long names in the bag" (and ?at=names): the things with the longest names and notes, to see the bag screen keep them in their slots
  FOOD_JUMP: { hp: 12, foods: ['bread', 'bread', 'honey-bun', 'berry-pie'] }, // the Studio's jump "Food in the bag" (and ?at=food): the player's health and the food put in the bag
  PIER_JUMP: { back: 30 }, // the Studio's jump "The pier" (and ?at=pier): how far back from the pier's end the player stands, facing the sea
  // fishing off the pier's end (js/fishing.js, after Fishmonger's cast / bite / reel). meter: how fast the power meter sweeps (whole bars a
  // second); castMin and castMax: how far past the pier's end the bobber lands at no power and at full power; drift: how far to either
  // side it may land; flight: seconds it flies; wait: seconds it floats before a bite (fewest, most); bite: seconds a bite lasts (a press
  // in time hooks it). The reel: start is how much of the line is in when hooked; gain how much a second of holding brings in; strain
  // how much tension a second of holding adds (more while the catch surges: its piece's pull); calm how much a second of letting go takes
  // off; slack how much of the line slips out a second while let go, swim while let go in a surge; lull the seconds between two surges
  // (fewest, most); surge a surge's seconds for a catch whose piece names none. catches: what bites, by the cast's power: the first row
  // whose upTo the power is at or under, each key's odds against the others in its row (near: junk and minnows; far: bream, the golden
  // carp and pouches of gold). spray and splash: the colour and count of the water's splash; arc how high the bobber flies; bob and
  // bobRate its float, dip how low it sinks at a bite, jig and jigRate its jerk in a surge. hud: the bars at the foot of the screen
  // (w, h, y up from the bottom, gap between them) and their colours; jump: the Studio's "Fishing" (and ?at=fishing): a catch on the
  // line part reeled in
  FISHING: { meter: 0.85, castMin: 60, castMax: 340, drift: 40, flight: 0.6, wait: [1.5, 3.5], bite: 0.9,
    start: 0.3, gain: 0.24, strain: 0.08, calm: 0.55, slack: 0.04, swim: 0.16, lull: [0.9, 2.2], surge: 0.6,
    catches: [
      { upTo: 0.34, name: 'near', odds: { 'old-boot': 3, 'rusty-can': 3, minnow: 5 } },
      { upTo: 0.72, name: 'mid', odds: { minnow: 4, 'sea-bream': 4, 'rusty-can': 1, 'gold-pouch': 1 } },
      { upTo: 1, name: 'far', odds: { 'sea-bream': 4, 'golden-carp': 2, 'gold-pouch': 2, 'old-boot': 1 } },
    ],
    spray: '#dff3ff', splash: 8, arc: 60, bob: 2, bobRate: 4, dip: 6, jig: 10, jigRate: 30,
    hud: { w: 420, h: 20, y: 150, gap: 34, back: 'rgba(74,58,102,0.55)', power: '#c9b6ff', line: '#8fd3b0', tension: '#ffb38f', snap: '#ff6f91', text: '#6b5a86', bite: '#ff6f91' },
    jump: { power: 0.8, key: 'sea-bream', line: 0.55, tension: 0.35, lull: 1.2 } },
  WOLF_JUMP: { stand: 220 }, // how far from the nearest thornwolf the Studio's jump (and ?at=wolf) puts the player: inside its lunge range, outside its circling
  // the cave, entered through its mouth in the forest: its own small area, generated from the run's seed, far south of the forest (out
  // of sight of it) on the same plane. gap is how far past the forest's edge it lies; cell is a floor block's side, wall how many rows of
  // rock show round the floor (only the first row is solid), rockH a rock block's height (lowest, highest); rooms is how many chambers
  // between the entrance and the rune chamber, roomR their size (smallest, largest), step how long the passage between two (shortest, longest), wander how
  // far (radians) each turns from straight on, tunnel the passages' width; runeR is the rune chamber's size, runeAt how far from its
  // centre the three rune stones stand; bossR is the boss chamber's size, bossGap the passage to it (the door stands in it, doorR its
  // solid size, doorAt how far into the passage); bats is how many bats in each chamber (fewest, most); chests how many chests in the
  // chambers; exitBack is how far behind the entrance's centre the way out is (a share of its size); enter is how near the mouth's
  // rocks the player must walk to go in; out is how far in front of the mouth the player comes out; crystals is how many crystals stud
  // the walls (a share of the rock blocks); winWait is how long (seconds) after the elder's thanks the victory screen comes
  CAVE: { gap: 2600, cell: 40, wall: 2, rockH: [30, 66], rooms: 2, roomR: [170, 220], step: [130, 210], wander: 0.6, tunnel: 120,
    runeR: 250, runeAt: 120, bossR: 320, bossGap: 260, doorR: 90, doorAt: 0.45, bats: [1, 3], chests: 2, exitBack: 0.55, enter: 14, out: 70,
    crystals: 0.12, winWait: 2.2 },
  // the areas (js/areas.js): places of their own, each a rectangle of the plane far north of the forest (out of sight of it), reached by
  // a signpost at the end of a path. way: how far in from a map's edge a signpost stands; arrive: how far past a signpost (away from
  // it) the player stands after taking it; clear: how far from a signpost no foes camp (so none is on the player as they arrive); gap: how far
  // past the forest's north edge the first area lies
  AREAS: { way: 60, arrive: 150, clear: 520, gap: 2600, apart: 2600, farR: 70, cairnR: 18 }, // apart: how far apart two areas' grounds lie side by side (the Seaside and the City), so neither is seen from the other; farR: how near an area's far-end cairn the player must walk to chart it; cairnR: the cairn's size (solid)
  // the City (js/city.js), Highcrest: an area beside the Seaside, reached by the path past the bridge to a signpost at the forest's edge
  // across the river. side is its walled square's side; ring the meadow between the wall and the area's edge (the player arrives on it,
  // south of the south gate); pad how far its ground goes on past its edges (only shown); cell a ground block's side; wall the wall's
  // thickness, wallH its height, merlon a battlement block's length; tower a tower's side; gateW a gate's width; mouth how far outside the
  // south gate the player counts as standing in it (the guards' thrust is for them); streetW the streets from the gates to the square (and
  // the roads on outside); square the square's half-side; fountain the fountain's solid radius; houses how many, houseGap the room between
  // two; guardOff how far beside the gate's edge each guard stands, guardOut how far out from the wall; jab how long a guard's spear stays
  // out after the jab (seconds); border how many rows of trees frame the meadow, trees how many more stand about in it; sayEvery the
  // seconds between two shouts at a player pushing a barred or shut gate; music its theme; name its name on the maps; mapTitle the big map's heading there
  CITY: { resume: 138, /* resume: how far south of the fountain's middle Continue puts a run saved in the City (on the square, clear of the fountain) */ side: 1600, ring: 420, pad: 800, cell: 40, wall: 60, wallH: 84, merlon: 20, tower: 96, gateW: 140, mouth: 110, streetW: 120, square: 240, fountain: 46, houses: 16, houseGap: 60,
    guardOff: 34, guardOut: 46, jab: 0.25, border: 2, trees: 30, sayEvery: 2, music: 'city', name: 'Highcrest', mapTitle: 'MAP · HIGHCREST' },
  // the Seaside, the first area: on the town's side away from the bridge, the path leaving town at leave (radians from the bridge's
  // bearing, so between two houses). w is its length from the land edge to the far sea, h its width (world units); pad how far its ground
  // goes on past its edges (only shown, so the plane never shows through); cell a ground block's side; grass the share of w that is
  // grass by the land edge, shore the share where the sea starts, shoreAmp and shoreFreq the shore's bends, wet the band of wet sand
  // before the water; pierW and pierLen the pier's width and how far it runs out over the water, pierIn how far it starts up the sand,
  // pierSpan how far off the middle it may stand (a share of h); rocks and palms: how many; rockR a rock's solid size (smallest, largest);
  // border how many rows of trees frame its land; crabs: camps of crabs on the sand (count, fewest, most a camp); music its theme;
  // mapTitle the big map's heading there; name its name on the maps
  // the Desert (js/desert.js), through Highcrest's west gate: name, music and mapTitle as the Seaside's; w, h its size, pad the ground past
  // its edges (only seen), cell its ground blocks; it lies north of the City, its ground apart from the City's by CFG.AREAS.apart.
  // dunes: how many, each [smallest, largest] radius (duneR) and its highest rise (duneH, only drawn: walking is flat); flats: how many
  // patches of baked, cracked ground and their radius (flatR); border: rows of rocks framing it; cacti, bones, rocks: how many stand about
  // (cactusR how wide a cactus is solid, rockR its rocks' sizes); camps: how many scorpion camps, each [fewest, most] scorpions (stings);
  // wraiths: how many dust wraiths drift alone; signOut: how far out from the City's west gate its signpost stands on the road
  DESERT: { name: 'The Desert', music: 'desert', mapTitle: 'MAP · THE DESERT', w: 2200, h: 1800, pad: 800, cell: 40, dunes: 16, duneR: [140, 300], duneH: 14,
    flats: 7, flatR: [90, 180], border: 2, cacti: 30, cactusR: 12, bones: 16, rocks: 10, rockR: [16, 30], camps: 5, stings: [2, 3], wraiths: 5, signOut: 0.55 },
  // the old lakebed in the Desert (js/desert.js): rx, ry its size (an oval, half-widths); off how far east or west of the Desert's middle
  // (a share of its width); salt where the white crust of the old shore begins (a share of the oval); sink how far its clay lies below
  // the sand; clear how far round it (a share of the oval) cacti, rocks and camps keep off; reeds, fish how many dead reed tufts along
  // its shore and fish skeletons on its floor; boat where the stranded rowboat lies (a share of the oval, east and south of its middle),
  // boatLen its length; chest where the buried chest lies (a share of the oval from its middle, x and y); dust how many cubes of sand a spadeful throws up
  LAKEBED: { rx: 300, ry: 190, off: 0.26, salt: 0.82, sink: 9, clear: 1.3, reeds: 16, fish: 6, boat: [-0.45, -0.3], boatLen: 90, chest: [0.18, 0.12], dust: 10 },
  // the status a foe can put on the player (js/status.js): tick is how often (seconds) poison bites; dryFloor the least the most hit
  // points can be brought down to by desiccation (a drink at the City's fountain or the well gives them back)
  STATUS: { tick: 1, dryFloor: 10 },
  // the Graveyard (js/graveyard.js), through Highcrest's east gate: name, music and mapTitle as the Seaside's; w, h its size, pad the ground
  // past its edges (only seen), cell its ground blocks; it lies beyond the City on the side away from the Seaside, its ground apart from the
  // City's by CFG.AREAS.apart. border: rows of dead trees framing it; plots: how many plots of graves, each rows x cols headstones (plotRows,
  // plotCols) spaced graveGap apart (a headstone is solid, stoneR); deadTrees: how many dead trees stand about (deadR how wide one is solid);
  // pathW the width of the gravel lane from the way in to the catacomb, pathBend how far it winds; crypt how far in from the far (east) edge
  // the catacomb's entrance stands (a share of w), cryptR its solid size; mist: how many patches of mist drift over it (mistR their sizes,
  // mistDrift how far each drifts, mistSpeed how fast); sky, fogNear, fogFar, light: the dusky sky, the nearer mist and the dimmer light
  // while the player is there; ghosts: how many drift alone (at least the gravedigger's 8: foes do not come back); ghouls, skeletons, goblins, wolves: camps, each [how many camps, fewest,
  // most]; signOut: how far out from the City's east gate its signpost stands on the road (a share of the City's meadow)
  GRAVEYARD: { name: 'The Graveyard', music: 'graveyard', mapTitle: 'MAP · THE GRAVEYARD', w: 2200, h: 1600, pad: 800, cell: 40, border: 2, plots: 9, plotRows: 3, plotCols: 4, graveGap: 72, stoneR: 12,
    deadTrees: 24, deadR: 14, pathW: 100, pathBend: 140, crypt: 0.16, cryptR: 70, mist: 46, mistR: [90, 190], mistDrift: 60, mistSpeed: 0.15,
    sky: '#ddd3ea', fogNear: 1550, fogFar: 3100, light: 1.35, ghosts: 10, ghouls: [3, 1, 2], skeletons: [4, 1, 2], goblins: [2, 2, 3], wolves: [2, 2, 3], signOut: 0.55 },
  // the Sunken Marsh (js/marsh.js), down the road that forks north-west out of Highcrest's north gate: name, music and mapTitle as the
  // Seaside's; w, h its size, pad the ground past its edges (only seen), cell its ground blocks; it lies west of the Desert, level with it,
  // its ground apart from the Desert's by CFG.AREAS.apart. border: rows of willows framing it; pools: how many pools of bog water (poolR
  // their sizes), sink how far the bog water lies below the peat (drawn only), slow the share of the walk speed left wading in it; reeds:
  // how many clumps of reeds stand along the pools' edges (drawn only); willows: how many willows stand about (willowR how wide one is
  // solid); lilies: how many marsh lilies grow on the bog water (the herbalist's); shrine: how far west of the middle the drowned shrine
  // stands (a share of w), shrinePool the round pool of bog it stands in, shrineR its flagstone platform, pillars how many broken
  // pillars ring it (pillarR solid), altarR how big its altar is (solid); mist, mistR, mistDrift, mistSpeed as the Graveyard's; sky,
  // fogNear, fogFar, light: its green haze while the player is there; frogs: camps of bog frogs [how many camps, fewest, most]; wisps:
  // how many will-o'-wisps drift alone; signOut: how far out from the City's north gate its signpost stands on the road (a share of the
  // City's meadow), signSide how far west of the gate (the same share)
  MARSH: { name: 'The Sunken Marsh', music: 'marsh', mapTitle: 'MAP · THE SUNKEN MARSH', w: 2200, h: 1800, pad: 800, cell: 40, border: 2, pools: 16, poolR: [110, 240],
    sink: 7, slow: 0.55, reeds: 90, willows: 22, willowR: 15, lilies: 5, shrine: 0.24, shrinePool: 260, shrineR: 120, pillars: 8, pillarR: 13, altarR: 22,
    mist: 30, mistR: [100, 200], mistDrift: 50, mistSpeed: 0.12, sky: '#d8e6d6', fogNear: 1500, fogFar: 3000, light: 1.4, frogs: [5, 2, 3], wisps: 8, signOut: 0.55, signSide: 0.3 },
  // the Studio's jumps into the Marsh (?at=frog, ?at=wisp, ?at=shrine): stand is how far from the foe the player starts, shrine how far
  // from the shrine's altar (south-west of it)
  MARSH_JUMP: { stand: 190, shrine: 80 },
  // the Frostpine Pass (js/pass.js), up the road that forks north-east out of Highcrest's north gate: name, music and mapTitle as the
  // Seaside's; w, h its size (a pass climbing north), pad the ground past its edges (only seen), cell its ground blocks; it lies east of the
  // Desert, level with it, its ground apart from the Desert's by CFG.AREAS.apart. border: rows of pines framing it; trackW how wide the
  // packed-snow track is that winds from the way in (south) up to the troll's lair (north), bends how many bends it takes, wander how far
  // each bend swings sideways (a share of w); drift how high the snow drifts rise (drawn only); ice: how many sheets of ice lie about,
  // iceTrack how many more across the track, iceR their sizes, iceSink how far below the snow they lie (drawn only); grip how fast a
  // player on ice gets their way back (each second: low slides long), slip the share of the walk speed a step on ice can push; pines: how
  // many stand about (pineR how wide one is solid); rocks: how many snowy outcrops (rockR their sizes, solid); lair: how far down from its
  // north edge the troll's lair is (a share of h), lairR its clearing, towerR how big the ruined watchtower behind it is (solid); snow: how
  // many flakes fall round the player, snowBox how wide and high the falling snow reaches, fall how fast they fall, sway how far they
  // swing; sky, fogNear, fogFar, light: its white haze while the player is there; wolves: packs of ice wolves [how many packs, fewest,
  // most]; signOut: how far out from the City's north gate its signpost stands on the road (a share of the City's meadow), signSide how
  // far east of the gate (the same share)
  PASS: { name: 'The Frostpine Pass', music: 'frost', mapTitle: 'MAP · THE FROSTPINE PASS', w: 1800, h: 2400, pad: 800, cell: 40, border: 2, trackW: 150, bends: 5, wander: 0.2,
    drift: 9, ice: 9, iceTrack: 3, iceR: [90, 190], iceSink: 3, grip: 1.4, slip: 1, pines: 46, pineR: 16, rocks: 14, rockR: [26, 48], lair: 0.17, lairR: 300, towerR: 64,
    snow: 150, snowBox: [900, 420], fall: 70, sway: 18, sky: '#e8eef8', fogNear: 1450, fogFar: 3000, light: 1.5, wolves: [5, 2, 3], signOut: 0.55, signSide: 0.3 },
  // the Studio's jumps into the Pass (?at=icewolf, ?at=troll, ?at=ice): stand is how far from the foe the player starts, ice how far
  // south of a sheet of ice on the track
  BOOTS_JUMP: { boots: 'hopper-boots', walk: 600 }, // the Studio's jump "Boots in the snow" (and ?at=boots): the boots worn, and how far north the player walks from the Pass's way in, over the drifts
  PASS_JUMP: { stand: 230, ice: 60 },
  // the North Gate (js/army.js): the field outside Highcrest's north wall where the Army of the North comes, an area of its own east of all
  // the others, level with the City, its ground CFG.AREAS.apart from theirs. name, music and mapTitle as the Seaside's; w, h its size, pad
  // the ground past its edges (only seen), cell its ground blocks; border: rows of trees framing its sides and north edge; edge how far in
  // from its sides the camp and the barricades keep; wallIn: how far up from its south edge the City's north wall runs (wallStep: the
  // stones that make it solid); signOut: how far out from the City's north gate its signpost stands, straight up the road (a share of the
  // City's meadow); waySide: how far east of the barred gate the way back stands; hold: how far before the gate the army marches to (and
  // the autopilot waits between waves); campIn: how far down from its north edge the camp's front is, standR how big the Warlord's
  // standard is (solid), spawnOut how far before the camp each wave forms; tents: how many across the camp (tentR how big one is,
  // solid), fires how many campfires before them; barricades: rows of crossed stakes before the gate, each [how far up from the wall, how
  // many across], barLen how long one is, stakeGap and stakeR its stakes (solid); roadW: how wide the muddy road is; muds: how many
  // patches of mud, mudR their sizes
  FIELD: { name: 'The North Gate', music: 'city', mapTitle: 'MAP · THE NORTH GATE', w: 1600, h: 1800, pad: 800, cell: 40, border: 2, edge: 160, wallIn: 120, wallStep: 40,
    signOut: 0.75, waySide: 0, hold: 260, campIn: 260, standR: 40, spawnOut: 160, tents: 7, tentR: 46, fires: 4, barricades: [[480, 4], [760, 3]], barLen: 150, stakeGap: 30,
    stakeR: 14, roadW: 160, muds: 10, mudR: [60, 130] },
  // the Army of the North's battle (js/army.js): muster: seconds after the player comes into the field (the Emperor's challenge taken)
  // before the first wave; rest: seconds between a wave beaten and the next; waves: each [soldiers, archers], in order, the Warlord after
  // the last; ranks: how deep a wave forms (the archers behind); guard: how many soldiers ride out with the Warlord, guardSide how far
  // apart they stand
  ARMY: { muster: 4, rest: 6, waves: [[4, 0], [5, 2], [6, 3]], ranks: 60, guard: 2, guardSide: 90 },
  // the Studio's jumps to the battle (?at=army, ?at=armywave, ?at=warlord, ?at=shield): hp the player's health then (as a hero would have
  // by now); side, up: where the player stands for the Warlord (west of the road, up from the hold); stand: how far south of the soldier
  // for the shield
  ARMY_JUMP: { hp: 90, side: 60, up: 680, stand: 110 },
  // the Palace of Highcrest (js/palace.js): a great hall on the City's north-west block, its doors facing south, its guards before them;
  // inside, its throne hall, an area of its own north of every other. at: the building's middle from the City's middle; w, d, h: its
  // width, depth and height; porch: how far its gatehouse stands out in front; keep: how far round it (and on south to the street) no
  // house stands; doorW: its doors' width; guardSide, guardOut: where its two guards stand from the doors' middle; solidR, solidGap:
  // the stones that make it solid. The hall: hw, hh the floor's size, cell its blocks, pad its dark ground past the walls, carpetW the
  // carpet's width, pillars (each side) and pillarR, pillarIn (from the side walls), dais its depth at the north end (daisH high),
  // throneBack from the north wall, emperorOut how far before the throne the Emperor stands, wallH the back (north, west) walls' height,
  // lowH the near (south, east) walls' (low, so the camera sees in), braziers along the carpet, out how far before the doors a player
  // stands coming out (and in from the hall's doors going in); sky the dark round the hall
  PALACE: { name: 'The Palace', music: 'city', mapTitle: 'MAP · THE PALACE OF HIGHCREST', at: [-430, -480], w: 440, d: 280, h: 120, porch: 34, keep: 80, doorW: 90, guardSide: 80, guardOut: 46,
    solidR: 40, solidGap: 50, hw: 760, hh: 1100, cell: 40, pad: 400, carpetW: 160, pillars: 4, pillarR: 26, pillarIn: 170, dais: 200, daisH: 10, throneBack: 80, emperorOut: 100,
    wallH: 170, lowH: 16, braziers: 3, out: 70, sky: '#2f2742' },
  // the Studio's jumps into the Palace (?at=palace, ?at=palacein, ?at=emperor): stand is how far before the doors (or the Emperor) the player starts
  PALACE_JUMP: { stand: 90 },
  // the catacomb under the Graveyard (js/catacomb.js): an area of its own, a chain of chambers joined by passages like the cave's, reached
  // down the steps of the Graveyard's crypt. name, music and mapTitle as the Seaside's; cell its blocks; wall: rings of stone round the
  // floor (the first solid); wallH: how tall the walls stand (lowest, highest); rooms: the halls between the entrance and the King's hall,
  // roomR their sizes, step the length of the passage before each, wander how far the chain may turn from straight on (radians), tunnel
  // the passages' width; kingR: the King's hall's size, kingGap its passage; pad: dark ground past the walls; sarcs: sarcophagi in each
  // hall [fewest, most] (sarcR how big one is, solid); candles: how many candles stand round each hall; bones: piles of bones on each
  // hall's floor; skeletons and ghouls: how many in each hall [fewest, most]; stairBack: how far back from the entrance's middle its
  // stair up stands (a share of its size); out: how far before the crypt's doorway the player comes back up; throneBack: how far back in
  // the King's hall its throne stands (a share of its size); kingStay: how long (seconds) the autopilot stays below before climbing out
  CATACOMB: { name: 'The Catacomb', music: 'cave', mapTitle: 'MAP · THE CATACOMB', cell: 40, wall: 2, wallH: [30, 58], rooms: 2, roomR: [160, 210], step: [130, 200],
    wander: 0.5, tunnel: 120, kingR: 300, kingGap: 200, pad: 240, sarcs: [1, 3], sarcR: 26, candles: 6, bones: 4, skeletons: [1, 2], ghouls: [0, 1],
    stairBack: 0.55, out: 90, throneBack: 0.7, kingStay: 70 },
  // the Studio's jumps into the catacomb (?at=catacombs, ?at=king): stand is how far from the Skeleton King the player starts, facing it
  KING_JUMP: { stand: 230 },
  // the Studio's jumps into the Graveyard (and ?at=graveyard, ?at=ghost, ?at=ghoul, ?at=skeleton, ?at=catacomb): how far from the foe the
  // player stands; crypt how far before the catacomb's doorway (down the lane)
  GRAVE_JUMP: { stand: 170, crypt: 80 },
  // the Studio's jumps into the Desert (and ?at=desert, ?at=scorpion, ?at=wraith, ?at=status): how far from the foe the player stands;
  // the status jump's poison (per tick, seconds) and desiccation
  DESERT_JUMP: { stand: 170, poison: 1, poisonTime: 6, dry: 8, dig: 46 }, // dig: how far south of the buried chest ?at=lakebed stands the player
  SEASIDE: { leave: 2.513, w: 2000, h: 1400, pad: 900, cell: 40, grass: 0.14, shore: 0.62, shoreAmp: 70, shoreFreq: 0.004, wet: 50,
    pierW: 80, pierLen: 440, pierIn: 40, pierSpan: 0.3, rocks: 14, rockR: [16, 30], palms: 16, border: 3, crabs: [5, 2, 3], music: 'sea',
    mapTitle: 'MAP · THE SEASIDE', name: 'The Seaside' },
  // the Seaside's waves (js/stage.js): foam washing up the sand (wash: how far, washSpeed how fast; foam its blocks' length along the shore)
  // and swells rolling in (rows of them, span how far out they start, speed how fast they roll, height how high a swell rises); after
  // Fishmonger's lake, whose water swells on a few sines; foamTop: how far the foam stands over the sand, lip: the least a swell shows over
  // the sea (lower, it is sunk out of sight): both keep the water's tops off the ground's, which would flicker
  WAVES: { wash: 34, washSpeed: 1.3, foam: 40, rows: 5, span: 420, speed: 70, height: 5, foamTop: 0.5, lip: 0.4 },
  // quests and the saved run: the "!" (a quest to give) and "?" (ready to hand in) over a giver's head, how high (world units) and how
  // big they are drawn, how fast they bob; the colour of the "Run saved" message
  QUEST: { markH: 96, markSize: 40, bob: 4, offer: '#ffcf4a', ready: '#7fd6a0', saved: '#8fcfa8', touchY: 80 }, // touchY: how far down (canvas units) the HUD's quest list moves on a touch screen, below the corner buttons
  FOE: { aggro: 0.7, lose: 1.6, homeNear: 40, stroll: 0.35, rest: 2.5, townPad: 50, knock: 0.18, hopH: 26, flee: 1.25, strafe: 0.45, flash: 0.15, hurtBlink: 18, slamAfter: 0.35, slamDust: 14, flap: 7, flyBob: 0.25, fadeOut: 1.5, lash: 0.2 }, // lash: how long (seconds) a bog frog's tongue shows out after its lash; fadeOut: how fast a ghost fades back out after its rush (of its full look, each second); aggro: the share of the ground from the player to the nearest screen edge within which a foe may notice the player (it caps each foe's own sight, so a foe starts hunting only once it is well on screen); flap: how fast a flier bobs; flyBob: how far (a share of its height)
  // the bindings: game code asks for an action, never a key. keys: keyboard codes; mouse: 0 left, 2 right; click: what a click
  // or tap does. Left click on the ground walks there (click to move); left click on a thing fires at it or uses it; right click attacks.
  CONTROLS: {
    move: { keys: ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'], click: 'ground' }, // WASD / arrows (Input.axis), or click the ground
    fire: { keys: ['Space', 'KeyJ'], mouse: [0], click: 'target' }, // shoot toward the pointer
    aim: { mouse: 'point' }, // the pointer on the ground is where the player aims
    attack: { keys: ['KeyL'], mouse: [2], click: 'enemy' }, // fight up close
    use: { keys: ['KeyE'], click: 'thing' }, // beg, talk, open, press
    bag: { keys: ['KeyI'], click: 'the BAG button' }, // the inventory (and a click or tap on the BAG button)
    map: { keys: ['Tab'], click: 'the MAP touch button' }, // the big map of the area (any key or tap closes it)
    quests: { keys: ['KeyQ'], click: 'the QUESTS button' }, // the quest log (and a click or tap on the QUESTS button)
    drop: { keys: ['KeyX', 'Delete'] }, // the inventory: drop the chosen item (or the DROP button)
    sell: { keys: ['KeyV'] }, // the inventory, in a town or the City: sell the chosen item at the smith's prices (or the SELL button)
    pause: { keys: ['Escape', 'KeyP'] },
    confirm: { keys: ['Space', 'Enter'] }, // menus: start, continue (a tap on the button does it by touch)
    newrun: { keys: ['KeyN'] }, // the title, with a saved run: start a new run instead of continuing (or the NEW RUN button)
    sound: { keys: ['KeyM'] }, // the title's sound switch
  },
};

// The landmarks: the houses round the town square, the well in its middle, the bridge over the river, and the Seaside's pier (where the player fishes).
// They stand where the world's generator puts them (js/world.js, with their sizes in CFG.WORLD). They are pieces so that a
// producer can pick them in the Studio, write a note on them, and give them values and reactions here.

// A house of Puddlebrook. The smith, the baker, the miller and the elder each stand at the door of theirs.
define('house', {});

// The stone well in the middle of the square. Its water heals: E beside it, and for price gold the player is healed to full, and any
// poison or desiccation on them is cured (js/status.js).
// price is what a drink costs; prompt is the tag over it; drink is what it says when it heals, full when the player is not hurt
// (nothing is taken), poor when the player has too little gold (nothing is taken).
define('well', { price: 5, prompt: 'Drink (5 gold)', drink: 'Cool, sweet water. You feel whole again!', full: "You're not thirsty.", poor: 'The well-keeper wants 5 gold.' });

// When the player uses it: not hurt, poisoned or dried out, it says so; too poor, it says so; otherwise the gold goes and the player is healed to full.
when('well', 'use', function (e) {
  if (Events.know('player.hp', this) >= Events.know('player.max_hp', this) && Events.know('player.dry', this) <= 0 && Events.know('player.poisoned', this) !== 'yes') { Events.run('Say', { text: this.full }, this); Events.run('PlaySound', { sound: 'talk' }, this); return; }
  if (Events.know('player.gold', this) < this.price) { Events.run('Say', { text: this.poor }, this); Events.run('PlaySound', { sound: 'shoo' }, this); return; }
  Events.run('Pay', { amount: this.price }, this);
  Events.run('Cure', { status: 'all' }, this);
  Events.run('Heal', { amount: Events.know('player.max_hp', this) }, this);
  Events.run('Say', { text: this.drink }, this);
  Events.run('PlaySound', { sound: 'well' }, this);
});

// The wooden bridge on the way to the forest. The Bridge Ogre lives under it.
define('bridge', {});

// The Seaside's wooden pier, running from the sand out over the water. Its size is the Seaside's (CFG.SEASIDE pierW, pierLen). At its far
// end the player fishes (js/fishing.js: the meter, the bite, the reel; CFG.FISHING its numbers and what bites).
// radius is how near its far end the player must stand to fish (with E's reach); prompt is the tag over it; snapped is what the player
// is told when the line snaps, missed when a bite is not hooked in time, away when the catch swims off the slack line.
define('pier', { radius: 24, prompt: 'Fish', snapped: 'SNAP! The line broke: it pulled too hard.', missed: 'Too slow: it took the bait and swam off.', away: 'It slipped the hook and swam away.' });

// When the player uses its far end: the power meter starts (E again casts).
when('pier', 'use', function (e) {
  Events.run('StartFishing', {}, this);
  Events.run('PlaySound', { sound: 'tab' }, this);
});

// When the line is cast (the meter locked): a whoosh as it flies out.
when('pier', 'cast', function (e) {
  Events.run('PlaySound', { sound: 'cast' }, this);
});

// When the bobber lands in the water: a plop.
when('pier', 'splash', function (e) {
  Events.run('PlaySound', { sound: 'splash' }, this);
});

// When something bites: the bobber dips, with its sound (E now hooks it).
when('pier', 'bite', function (e) {
  Events.run('PlaySound', { sound: 'bite' }, this);
});

// When the bite is hooked: the reel begins.
when('pier', 'hook', function (e) {
  Events.run('PlaySound', { sound: 'hook' }, this);
});

// When the tension fills: the line snaps, and the catch is lost.
when('pier', 'snap', function (e) {
  Events.run('Tell', { text: this.snapped }, this);
  Events.run('PlaySound', { sound: 'snap' }, this);
});

// When the catch gets away (a bite missed, or reeled out to nothing): a line saying which.
when('pier', 'escape', function (e) {
  Events.run('Tell', { text: e.why === 'missed' ? this.missed : this.away }, this);
  Events.run('PlaySound', { sound: 'plop' }, this);
});

// The City's wall: pale stone round Highcrest, battlements along the top, a tower at each corner and either side of each gate. Its size is
// the City's (CFG.CITY wall, wallH, tower); nothing goes through it but by a gate.
define('city-wall', {});

// The fountain in Highcrest's square: a stone basin of water, a pillar and a little bowl that spills. Its size is CFG.CITY.fountain.
// Its water is free: a drink cures desiccation (the most hit points come back: js/status.js), though it does not heal.
// radius is how near it E reaches it (its basin's size); prompt is the tag over it; drink is what it says curing desiccation, fresh when
// the player is not dried out.
define('fountain', { radius: 46, prompt: 'Drink', drink: 'Cool, clear water. You feel whole again!', fresh: 'Refreshing. You were not thirsty.' });

// When the player drinks from it: dried out, the most hit points come back; otherwise just a sip.
when('fountain', 'use', function (e) {
  if (Events.know('player.dry', this) > 0) { Events.run('Cure', { status: 'dry' }, this); Events.run('Say', { text: this.drink }, this); Events.run('PlaySound', { sound: 'well' }, this); return; }
  Events.run('Say', { text: this.fresh }, this);
  Events.run('PlaySound', { sound: 'drink' }, this);
});

// A cactus of the Desert: a green trunk with an arm or two and a pink flower on top. Solid: it stands in the way. Its size is CFG.DESERT.cactusR.
define('cactus', {});

// Bones bleaching in the Desert's sand: a skull and a few ribs. Only to be seen.
define('bones', {});

// The Desert's old lakebed: an oval of dried clay crazed into plates, sunk a little below the sand, a white salt crust where its shore
// was, dead reeds, fish skeletons and a rowboat stranded on it. Its size is CFG.LAKEBED. A chest lies buried in it (buried-chest.js).
define('lakebed', {});

// A headstone of the Graveyard: a grey slab, a cross or a rounded stone, a little mossy, in the rows of its plots (some lean). Solid: it
// stands in the way. Its size is CFG.GRAVEYARD.stoneR.
define('headstone', {});

// A dead tree of the Graveyard: a bare lilac-grey trunk with crooked branches and no leaves. Solid; a swing at it shakes nothing loose.
// Its size is CFG.GRAVEYARD.deadR.
define('dead-tree', {});

// A sarcophagus of the catacomb: a long stone coffin with a carved lid, in the burial halls. Solid: it stands in the way. Its size is
// CFG.CATACOMB.sarcR.
define('sarcophagus', {});

// The bone throne: the Skeleton King's seat at the back of his hall, built of stone and stacked skulls. Solid.
define('bone-throne', {});

// A willow of the Sunken Marsh: a short grey-brown trunk under a drooping mound of pale green leaves hanging to the ground. Solid. Its
// size is CFG.MARSH.willowR.
define('willow', {});

// Reeds of the Sunken Marsh: a clump of tall thin green stalks with brown heads, along the edges of its pools of bog water. Drawn only:
// the player walks through them.
define('reeds', {});

// A broken pillar of the drowned shrine: a pale stone column, snapped off at some height, green with moss, round the shrine's platform.
// Solid. Its size is CFG.MARSH.pillarR.
define('shrine-pillar', {});

// A pine of the Frostpine Pass: a dark trunk under tiers of blue-green boughs, each tier capped with snow, framing and dotting the Pass.
// Solid. Its size is CFG.PASS.pineR.
define('pine', {});

// A snowy rock of the Frostpine Pass: a grey-lilac outcrop with snow on top. Solid. Its size is set when the Pass is made (CFG.PASS.rockR).
define('snow-rock', {});

// The ruined watchtower of the northern watch: a broken stone tower at the back of the Frost Troll's lair, its top fallen in, snow in its
// gaps, a dark doorway and a bare flagpole where the War Banner flew. Solid. Its size is CFG.PASS.towerR.
define('watchtower', {});

// A pillar of the Palace's throne hall: a tall pale marble column on a square base, a gold band and capital. Solid. Its size is CFG.PALACE.pillarR.
define('palace-pillar', {});

// A brazier of the throne hall: a gold bowl on a stand, its coals glowing, either side of the carpet. Solid.
define('brazier', {});

// The Emperor's throne: a high-backed seat of gold and royal purple on the hall's dais, a canopy over it. Solid.
define('palace-throne', {});

// The throne hall's wall: pale stone, tall at the back (north and west), low at the near sides so the camera sees in. Solid.
define('palace-wall', {});

// A barricade before Highcrest's north gate: a row of sharpened stakes crossed in pairs, lashed to a rail, in rows across the field with
// gaps to go through; cover from the northern archers' arrows. Solid. Its size is CFG.FIELD.barLen.
define('barricade', {});

// A tent of the Army of the North: a peaked canvas tent with a steel-blue stripe, in a row across the camp at the field's north end. Solid.
// Its size is CFG.FIELD.tentR.
define('war-tent', {});

// Highcrest's north wall seen from outside: pale stone with battlements, two towers either side of the north gate, barred behind the player
// while the battle lasts. Solid.
define('north-wall', {});

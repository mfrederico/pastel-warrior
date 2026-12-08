// The landmarks: the houses round the town square, the well in its middle, the bridge over the river, and the Seaside's pier.
// They stand where the world's generator puts them (js/world.js, with their sizes in CFG.WORLD). They are pieces so that a
// producer can pick them in the Studio, write a note on them, and give them values and reactions here.

// A house of Puddlebrook. The smith, the baker, the miller and the elder each stand at the door of theirs.
define('house', {});

// The stone well in the middle of the square. Its water heals: E beside it, and for price gold the player is healed to full.
// price is what a drink costs; prompt is the tag over it; drink is what it says when it heals, full when the player is not hurt
// (nothing is taken), poor when the player has too little gold (nothing is taken).
define('well', { price: 5, prompt: 'Drink (5 gold)', drink: 'Cool, sweet water. You feel whole again!', full: "You're not thirsty.", poor: 'The well-keeper wants 5 gold.' });

// When the player uses it: not hurt, it says so; too poor, it says so; otherwise the gold goes and the player is healed to full.
when('well', 'use', function (e) {
  if (Events.know('player.hp', this) >= Events.know('player.max_hp', this)) { Events.run('Say', { text: this.full }, this); Events.run('PlaySound', { sound: 'talk' }, this); return; }
  if (Events.know('player.gold', this) < this.price) { Events.run('Say', { text: this.poor }, this); Events.run('PlaySound', { sound: 'shoo' }, this); return; }
  Events.run('Pay', { amount: this.price }, this);
  Events.run('Heal', { amount: Events.know('player.max_hp', this) }, this);
  Events.run('Say', { text: this.drink }, this);
  Events.run('PlaySound', { sound: 'well' }, this);
});

// The wooden bridge on the way to the forest. The Bridge Ogre lives under it.
define('bridge', {});

// The Seaside's wooden pier, running from the sand out over the water. Its size is the Seaside's (CFG.SEASIDE pierW, pierLen).
define('pier', {});

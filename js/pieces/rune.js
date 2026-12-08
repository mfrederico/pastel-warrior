// A rune stone: a grey standing stone with a coloured glyph, one of three in the rune chamber. Pressed in the order the boss door's
// glyphs glow, they open the door; a wrong press puts them all out and wakes a bat.

// radius is how big it is; prompt is the tag over it; stone is how it looks (its glyph's colour is CFG.PAL.glyph); bats is how many bats
// a wrong press wakes.
define('rune', { radius: 16, prompt: 'Press', stone: '#c9c0dc', bats: 1 });

// When the player presses it: the engine checks the door's order.
when('rune', 'use', function (e) {
  Events.run('PressRune', {}, this);
});

// When it has been pressed: the right one hums and glows; a wrong one puts them all out, and a bat wakes.
when('rune', 'pressed', function (e) {
  if (e.right === 'yes') { Events.run('PlaySound', { sound: 'rune' }, this); return; }
  Events.run('PlaySound', { sound: 'shoo' }, this);
  Events.run('Say', { text: 'The glow fades...' }, this);
  Events.run('SpawnFoe', { foe: 'bat', count: this.bats }, this);
});

// The drowned shrine: an old stone shrine sunk in a round pool of the Sunken Marsh, its flagstone platform half under the bog, broken
// pillars round it and an altar in the middle where an old sword stands point-down in the stone: the Oldguard Blade. E at the altar draws
// it out (it falls at the player's feet); taken, it stays taken.

// radius is how big the altar is (how near E reaches it); loot is the sword it holds; prompt is the tag over it; stone and moss are how
// it looks; take_line is what the player is told drawing the sword.
define('drowned-shrine', { radius: 24, loot: 'oldguard-blade', prompt: 'Draw the sword', stone: '#c9cfd6', moss: '#9fc29a', take_line: 'The old sword slides free of the stone with a ring. Marsh water runs off its blade.' });

// When the player uses it: the sword comes out of the altar and falls before them; once taken there is nothing more.
when('drowned-shrine', 'use', function (e) {
  if (this.open) return;
  Events.run('Unearth', {}, this);
  Events.run('Drop', { item: this.loot, count: 1 }, this);
  Events.run('Tell', { text: this.take_line }, this);
  Events.run('PlaySound', { sound: 'shing' }, this);
});

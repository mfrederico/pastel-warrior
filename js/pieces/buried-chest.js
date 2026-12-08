// The buried chest: an old chest sunk in the Desert's dried lakebed, only a corner of its lid poking out of a mound of sand. E digs at
// it, a spadeful at a time; once it is dug out its lid flies up and the odd scabbard (and some coins) pop out. Dug up, it stays dug up.

// radius is how big it is (how near E reaches it); spadefuls is how many digs bring it up; loot is the item inside; coins is the gold
// with it; prompt is the tag over it; wood and band are how it looks; dig_line is what the player is told as the spade first strikes wood.
define('buried-chest', { radius: 20, spadefuls: 3, loot: 'odd-scabbard', coins: 6, prompt: 'Dig', wood: '#b99ad0', band: '#d9b35c', dig_line: 'Your hands strike old wood under the clay...' });

// When the player digs at it: a spadeful comes off, with sand flying; the first one tells of the wood beneath; the last brings the chest
// up, its lid flies open and what it held pops out. Once dug up there is nothing more to dig.
when('buried-chest', 'use', function (e) {
  if (this.open) return;
  Events.run('Dig', {}, this);
  Events.run('PlaySound', { sound: 'dig' }, this);
  if (Events.know('self.depth', this) === 1) Events.run('Tell', { text: this.dig_line }, this);
  if (Events.know('self.depth', this) < this.spadefuls) return;
  Events.run('Unearth', {}, this);
  Events.run('Drop', { item: this.loot, count: 1 }, this);
  Events.run('Drop', { item: 'coin', count: this.coins }, this);
  Events.run('PlaySound', { sound: 'chest' }, this);
});

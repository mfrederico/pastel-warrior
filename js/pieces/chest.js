// A chest: an old lilac chest with brass bands in a cave chamber. E (or a click) opens it: a magic item and some coins inside.

// radius is how big it is; loot is the items one may hold (one is picked, what the player has not got first); coins is the gold in it;
// prompt is the tag over it; wood and band are how it looks.
define('chest', { radius: 18, loot: 'ring-of-sparks ring-of-mending dash-boots hopper-boots shell-mail', coins: 4, prompt: 'Open', wood: '#c9a7e0', band: '#f2c95c' });

// When the player opens it: the lid flies up, a magic item and coins pop out. An open chest stays open.
when('chest', 'use', function (e) {
  if (this.open) return;
  Events.run('OpenChest', {}, this);
  Events.run('DropLoot', { list: this.loot }, this);
  Events.run('Drop', { item: 'coin', count: this.coins }, this);
  Events.run('PlaySound', { sound: 'chest' }, this);
});

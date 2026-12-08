// The beggar: the player. A nobody in a patched tunic who walks the pastel forest (WASD, the arrows, or a click on the ground).

// speed is how fast they walk (world units a second); max_hp is their full health in hearts; radius is how wide they are for bumping into things.
define('player', { speed: 230, max_hp: 5, radius: 14 });

// When a run starts: full health, and a word about the empty pockets.
when('player', 'spawn', function (e) {
  this.hp = this.max_hp;
  Events.run('Say', { text: 'My pockets are empty...' }, this);
});

// When something hits them: they lose that much health, and at 0 they die.
when('player', 'hit', function (e) {
  this.hp = Math.max(0, this.hp - (e.amount || 1));
  Events.run('PlaySound', { sound: 'hurt' }, this);
  if (this.hp <= 0) Events.fire('die', { by: e.source || 'harm' }, this);
});

// When they die: the run is over.
when('player', 'die', function (e) {
  Events.run('PlaySound', { sound: 'die' }, this);
  Events.run('EndRun', {}, this);
});

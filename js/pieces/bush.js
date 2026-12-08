// The berry bush: a round pastel bush in the forest, dotted with pink berries. It rustles when walked into, poked or hit,
// and a sword's swing shakes a coin out of it now and then.

// radius is how big it is; wobble_time is how long it shakes when disturbed (seconds); coin_chance is the chance a sword's hit
// shakes out a coin; coins_left is how many coins it holds in all.
define('bush', { radius: 20, wobble_time: 0.6, coin_chance: 0.35, coins_left: 2 });

// When the player walks into it: it rustles.
when('bush', 'touch', function (e) {
  Events.run('Rustle', { time: this.wobble_time }, this);
  Events.run('PlaySound', { sound: 'rustle' }, this);
});

// When the player pokes it (use): it rustles too, and keeps its berries to itself for now.
when('bush', 'use', function (e) {
  Events.run('Rustle', { time: this.wobble_time }, this);
  Events.run('PlaySound', { sound: 'rustle' }, this);
});

// When it is hit (a pebble or the sword): it rustles, and a sword's hit may shake out one of its coins.
when('bush', 'hit', function (e) {
  Events.run('Rustle', { time: this.wobble_time }, this);
  Events.run('PlaySound', { sound: 'rustle' }, this);
  if (e.source !== 'sword' || this.coins_left <= 0 || Math.random() >= this.coin_chance) return;
  this.coins_left -= 1;
  Events.run('Drop', { item: 'coin', count: 1 }, this);
});

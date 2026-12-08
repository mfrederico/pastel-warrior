// A forest tree: a lilac trunk under two stacked blocks of pastel leaves. A sword's swing or a pebble shakes it, and now and then
// heart berries fall out of its leaves. A tree that has given berries is bare for a while (regrow): one helping per visit.

// berry_chance is the chance a shake brings berries down; berries is how many fall; regrow is how many seconds a tree stays bare
// after it gave berries; shake_time is how long it sways.
define('tree', { berry_chance: 0.3, berries: 1, regrow: 90, shake_time: 0.7 });

// When it is hit (the sword or a pebble): it sways and rustles; unless it is still bare from its last berries, a throw of
// berry_chance drops berries at its foot, and then it is bare for regrow seconds.
when('tree', 'hit', function (e) {
  Events.run('Rustle', { time: this.shake_time }, this);
  Events.run('PlaySound', { sound: 'rustle' }, this);
  const now = Events.know('game.time', this);
  if (this.berried_at !== undefined && now - this.berried_at < this.regrow) return;
  if (Math.random() >= this.berry_chance) return;
  this.berried_at = now;
  Events.run('Drop', { item: 'berry', count: this.berries }, this);
});

// The crab: a coral crab on the Seaside's sand, a mild foe. It sidles at the player in a zigzag, and up close it raises both claws
// (its warning: a line shows where it will go) and darts in for a pinch. It drops a coin now and then.

// radius is how big it is; max_hp is its health; speed is how fast it sidles; sight is how near the player must come before it hunts;
// zig is how far (radians) its zigzag swings off the straight line, zig_rate how fast; think is the seconds between two of its timers;
// pinch_range is how near it must be to pinch; raise_time is how long its claws are up first (seconds); pinch_speed and pinch_time are its
// dart's speed and length; damage is what a pinch takes; knock is how hard a hit throws it back; fame is what it is worth; xp is the
// experience its first kill gives (each later kill of its kind gives less, CFG.XP); coin_chance is its drop; color, claw and shine are how it looks.
define('crab', { brain: 'scuttle', radius: 13, max_hp: 4, speed: 105, sight: 260, zig: 0.9, zig_rate: 3, think: 1.3, pinch_range: 110, raise_time: 0.5, pinch_speed: 360, pinch_time: 0.22, damage: 2, knock: 260, fame: 1, xp: 2, coin_chance: 0.4, color: '#ffb3a7', claw: '#ff8f8f', shine: '#ffd6cf' });

// Each time its timer comes round while it hunts: near enough, it raises its claws, then darts in to pinch.
when('crab', 'timer', function (e) {
  if (e.dist > this.pinch_range) return;
  Events.run('Lunge', { crouch: this.raise_time, speed: this.pinch_speed, time: this.pinch_time }, this);
  Events.run('PlaySound', { sound: 'snip' }, this);
});

// When it touches the player (a pinch that lands, a bump): it pinches, and scuttles back.
when('crab', 'touch', function (e) {
  Events.run('Harm', { amount: this.damage }, this);
  Events.run('Knock', { force: this.knock }, this);
});

// When it dies: a crunch, and maybe a coin.
when('crab', 'die', function (e) {
  Events.run('PlaySound', { sound: 'crunch' }, this);
  if (Math.random() < this.coin_chance) Events.run('Drop', { item: 'coin', count: 1 }, this);
});

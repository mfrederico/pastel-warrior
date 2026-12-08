// The cave bat: pale blue, with flapping wings. It flutters at you in erratic swoops and often flits away from a sword's swing; a
// pebble or a bolt catches it easily.

// radius is how big it is; max_hp is its health; speed is how fast it swoops; swoop_time is how long each swoop lasts (seconds),
// swoop_spread how far (radians) off straight at you it may go; fly is how high it flies; sight is how near the player must come
// before it hunts; leash is how far from its roost it follows; think is the seconds between its timers; dodge is the chance a sword's
// swing misses it; damage is what its bite takes; knock is how hard a hit throws it; fame is what it is worth; xp is the experience its first kill gives (each later kill of its kind gives less, CFG.XP); coin_chance is its
// drop; color and wing are how it looks.
define('bat', { brain: 'swoop', radius: 12, max_hp: 2, speed: 210, swoop_time: 0.5, swoop_spread: 1.1, fly: 30, sight: 320, leash: 380, think: 2, dodge: 0.5, damage: 3, knock: 160, fame: 2, xp: 3, coin_chance: 0.5, color: '#bfe3ff', wing: '#9fc6ea' });

// When it touches the player: a nip.
when('bat', 'touch', function (e) {
  Events.run('Harm', { amount: this.damage }, this);
});

// When it dies: maybe a coin.
when('bat', 'die', function (e) {
  Events.run('PlaySound', { sound: 'squeak' }, this);
  if (Math.random() < this.coin_chance) Events.run('Drop', { item: 'coin', count: 1 }, this);
});

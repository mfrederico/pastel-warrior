// A crystal shard: a sharp pink crystal that breaks off the Geode Golem at half health and circles it, cutting whoever it meets.
// One good hit shatters it.

// radius is how big it is; max_hp is its health; orbit_r is how far from the golem it circles, orbit_speed how fast (radians a second);
// sight is how near the player must come before it counts as hunting; think is the seconds between its timers; damage is what its cut
// takes; knock is how a hit rocks it (it keeps circling); fame is what it is worth; xp is the experience its first kill gives (each later kill of its kind gives less, CFG.XP); color is how it looks.
define('crystal-shard', { brain: 'orbit', radius: 11, max_hp: 1, orbit_r: 80, orbit_speed: 2.4, sight: 9999, think: 9, damage: 3, knock: 0, fame: 1, xp: 1, color: '#ffd1e0' });

// When it touches the player: a cut.
when('crystal-shard', 'touch', function (e) {
  Events.run('Harm', { amount: this.damage }, this);
});

// When it dies: it shatters with a glassy tinkle (the group's pop and fame are in group-enemy.js).
when('crystal-shard', 'die', function (e) {
  Events.run('PlaySound', { sound: 'shatter' }, this);
});

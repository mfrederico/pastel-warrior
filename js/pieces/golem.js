// The Geode Golem: the cave's boss, a hulking figure of pastel crystal blocks in the deepest chamber. It rolls crystal boulders at you
// in straight lines, and up close raises its fists while a ring shows on the ground, then slams. At half health crystal shards break
// off and circle it. Drops the golem heart (the elder's quest), a magic item and gold.

// radius is how big it is (size scales its body); max_hp is its health; speed is how fast it lumbers; sight is how near the player must
// come before it wakes; leash is how far from its chamber's centre it follows; think is the seconds between two of its timers;
// slam_at is how near the player must be for a slam, else it rolls a boulder; slam_radius is the ring's size, slam_ahead how far in
// front of it, slam_warn how long the ring shows (seconds); damage is the slam's blow, shove its touch; shake is how hard the ground
// shakes; knock is how far a hit rocks it; rage_at is the share of its health at which the shards break off, shards how many;
// fame is what it is worth; xp is the experience its first kill gives (each later kill of its kind gives less, CFG.XP); coins its gold; loot the magic items it may drop (one); unique means it stays dead in a saved run;
// color, crystal and eye are how it looks.
define('golem', { brain: 'slam', unique: true, radius: 38, size: 1.2, max_hp: 60, speed: 55, sight: 420, leash: 260, think: 1.4, slam_at: 150, slam_radius: 110, slam_ahead: 40, slam_warn: 1, damage: 12, shove: 3, shake: 10, knock: 20, rage_at: 0.5, shards: 4, fame: 25, xp: 80, coins: 20,
  loot: 'ring-of-sparks ring-of-mending dash-boots shell-mail', color: '#c9b6e8', crystal: '#ffd1e0', eye: '#fff3a0' });

// Each time its timer comes round while it hunts: near, it raises its fists and a slam ring shows; further off, it rolls a boulder.
when('golem', 'timer', function (e) {
  if (e.dist <= this.slam_at) { Events.run('Slam', { radius: this.slam_radius, warn: this.slam_warn, ahead: this.slam_ahead }, this); return; }
  Events.run('ShootAt', { item: 'boulder' }, this);
});

// When its fists come down: the ground shakes, and whoever is still inside the ring is hurt.
when('golem', 'slam', function (e) {
  Events.run('PlaySound', { sound: 'slam' }, this);
  Events.run('Shake', { amount: this.shake }, this);
  if (e.hit === 'yes') Events.run('Harm', { amount: this.damage }, this);
});

// After a hit has taken its health (the enemies' group): at rage_at of its health, its shards break off and circle it, once.
after('golem', 'hit', function (e) {
  if (this.raged || this.hp <= 0 || this.hp > this.max_hp * this.rage_at) return;
  this.raged = true;
  Events.run('SpawnFoe', { foe: 'crystal-shard', count: this.shards }, this);
  Events.run('Shake', { amount: this.shake }, this);
  Events.run('PlaySound', { sound: 'boss' }, this);
});

// When it touches the player: a shove of crystal.
when('golem', 'touch', function (e) {
  Events.run('Harm', { amount: this.shove }, this);
});

// When it dies: its heart, a magic item and its gold.
when('golem', 'die', function (e) {
  Events.run('Drop', { item: 'golem-heart', count: 1 }, this);
  Events.run('DropLoot', { list: this.loot }, this);
  Events.run('Drop', { item: 'coin', count: this.coins }, this);
  Events.run('PlaySound', { sound: 'boss' }, this);
});

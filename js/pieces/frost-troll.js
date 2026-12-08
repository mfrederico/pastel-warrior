// The Frost Troll: the Frostpine Pass's boss, a hulking troll of pale blue hide and white shaggy hair, frost in his beard, an icicle club
// in his fist, before the ruined watchtower of the northern watch. Further off he heaves a block of ice over his head while a dotted line
// shows where it will fly, then throws it; up close he raises his club while an icy ring shows on the ground, then slams it down. At half
// health he roars and his ice wolves come running. He keeps the War Banner of the northern watch, and drops it with his gold.

// brain slam: he walks at the player and slams when near; radius is how big he is (size scales his body); max_hp is his health; speed is
// how fast he stomps; sight is how near the player must come before he wakes; leash is how far from his lair he follows; think is the
// seconds between two of his timers (longer than slam_warn, so there is a moment to strike back after each slam); slam_at is how near the
// player must be for a slam, else he throws; slam_radius is the ring's size, slam_ahead how far in front of him, slam_warn how long the
// ring shows (seconds); ring_color and ring_edge are the ring's ice; range is how far his throw's line reaches, throw_warn how long he
// holds the block up first (seconds); damage is the slam's blow, shove his touch; shake is how hard the ground shakes; knock is how far a
// hit rocks him; rage_at is the share of his health at which he roars for his wolves, wolves how many come, roar_line what he roars; fame
// is what he is worth; xp is the experience his first kill gives; coins his gold; unique means he stays dead in a saved run; fall_line is
// told when he falls; color (his hide), hair, skin, club and ice are how he looks.
define('frost-troll', { brain: 'slam', unique: true, radius: 38, size: 2.4, max_hp: 90, speed: 60, sight: 480, leash: 380, think: 2.1, slam_at: 160, slam_radius: 120, slam_ahead: 30, slam_warn: 1.0,
  ring_color: '#9fd4f5', ring_edge: '#5fb4ea', range: 520, throw_warn: 0.8, damage: 12, shove: 3, shake: 10, knock: 12, rage_at: 0.5, wolves: 2, roar_line: 'HRAAAH! To me, my wolves!', fame: 50, xp: 150, coins: 35,
  fall_line: 'The Frost Troll crashes down into the snow. Under him, frozen stiff: the War Banner of the northern watch.', color: '#b9d3ee', hair: '#f4f8ff', skin: '#cfe2f5', club: '#cfeaff', ice: '#e3f4ff' });

// Each time his timer comes round while he hunts: near, he raises his club and an icy ring shows; further off, he heaves up a block of ice.
when('frost-troll', 'timer', function (e) {
  if (e.dist <= this.slam_at) { Events.run('Slam', { radius: this.slam_radius, warn: this.slam_warn, ahead: this.slam_ahead }, this); return; }
  if (e.dist > this.range) return;
  Events.run('Aim', { time: this.throw_warn }, this);
  Events.run('PlaySound', { sound: 'heave' }, this);
});

// When the block is up and aimed: he throws it along the line.
when('frost-troll', 'loose', function (e) {
  Events.run('ShootAt', { item: 'ice-block' }, this);
});

// When his club comes down: the ice cracks, the ground shakes, shards fly, and whoever is still inside the ring is hurt.
when('frost-troll', 'slam', function (e) {
  Events.run('PlaySound', { sound: 'crack' }, this);
  Events.run('Shake', { amount: this.shake }, this);
  Events.run('Burst', { color: this.ice, count: 10 }, this);
  if (e.hit === 'yes') Events.run('Harm', { amount: this.damage }, this);
});

// After a hit has taken his health (the enemies' group): at rage_at of it, once, he roars and his ice wolves come.
after('frost-troll', 'hit', function (e) {
  if (this.raged || this.hp <= 0 || this.hp > this.max_hp * this.rage_at) return;
  this.raged = true;
  Events.run('Say', { text: this.roar_line }, this);
  Events.run('SpawnFoe', { foe: 'ice-wolf', count: this.wolves }, this);
  Events.run('Shake', { amount: this.shake }, this);
  Events.run('PlaySound', { sound: 'roar' }, this);
});

// When he touches the player: a shove of his frozen shoulder.
when('frost-troll', 'touch', function (e) {
  Events.run('Harm', { amount: this.shove }, this);
});

// When he dies: the War Banner, his gold, and a line saying so.
when('frost-troll', 'die', function (e) {
  Events.run('Drop', { item: 'war-banner', count: 1 }, this);
  Events.run('Drop', { item: 'coin', count: this.coins }, this);
  Events.run('Tell', { text: this.fall_line }, this);
  Events.run('PlaySound', { sound: 'boss' }, this);
});

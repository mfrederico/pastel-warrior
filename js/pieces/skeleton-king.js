// The Skeleton King: the catacomb's boss, a tall crowned skeleton in a tattered lilac robe before his bone throne. Further off he hurls
// bones, each first held up over his crowned head while a dotted line shows where it will fly; up close he raises his sceptre while a ring shows on the ground, then slams it down. Twice as he weakens he calls his dead up
// from the floor (skeleton archers). Drops the Ring of the Dead King, the sealed scroll (a quest item) and his gold.

// brain slam: he walks at the player and slams when near; radius is how big he is (size scales his body); max_hp is his health; speed is
// how fast he strides; sight is how near the player must come before he wakes; leash is how far from his hall's middle he follows; think
// is the seconds between two of his timers (longer than slam_warn, so there is a moment to strike back after each slam); slam_at is how near the player must be for a slam, else he throws a bone; slam_radius is the
// ring's size, slam_ahead how far in front of him, slam_warn how long the ring shows (seconds); range is how far his throw's line reaches, throw_warn how long he holds the bone up first (seconds); damage is the slam's blow, shove his
// touch; shake is how hard the ground shakes; knock is how far a hit rocks him; summons is how many times he calls his dead (evenly as
// his health falls: at 2/3 and 1/3 for two), summon_count how many skeletons each time, call_line what he cries; fame is what he is
// worth; xp is the experience his first kill gives; coins his gold; unique means he stays dead in a saved run; fall_line is told when he
// falls; color (his robe), bone, crown and eye are how he looks.
define('skeleton-king', { brain: 'slam', unique: true, radius: 30, size: 1.6, max_hp: 70, speed: 58, sight: 460, leash: 300, think: 2.2, slam_at: 150, slam_radius: 105, slam_ahead: 35, slam_warn: 1.0, range: 600, throw_warn: 0.7,
  damage: 11, shove: 3, shake: 9, knock: 15, summons: 2, summon_count: 2, call_line: 'Rise, my servants!', fame: 40, xp: 120, coins: 30,
  fall_line: 'The Skeleton King crumbles. Among his bones: a ring, and a scroll under a black seal.', color: '#a99ad0', bone: '#f4efe6', crown: '#ffd86b', eye: '#9fe8ff' });

// Each time his timer comes round while he hunts: near, he raises his sceptre and a slam ring shows; further off, he lifts a bone over his
// head and aims (the warning: the bone held up, a dotted line on the ground where it will fly).
when('skeleton-king', 'timer', function (e) {
  if (e.dist <= this.slam_at) { Events.run('Slam', { radius: this.slam_radius, warn: this.slam_warn, ahead: this.slam_ahead }, this); return; }
  if (e.dist > this.range) return;
  Events.run('Aim', { time: this.throw_warn }, this);
  Events.run('PlaySound', { sound: 'creak' }, this);
});

// When the bone is up and aimed: he hurls it along the line.
when('skeleton-king', 'loose', function (e) {
  Events.run('ShootAt', { item: 'bone' }, this);
});

// When his sceptre comes down: the ground shakes, and whoever is still inside the ring is hurt.
when('skeleton-king', 'slam', function (e) {
  Events.run('PlaySound', { sound: 'slam' }, this);
  Events.run('Shake', { amount: this.shake }, this);
  if (e.hit === 'yes') Events.run('Harm', { amount: this.damage }, this);
});

// After a hit has taken his health (the enemies' group): each time it falls past the next of his summons' marks, he calls his dead.
after('skeleton-king', 'hit', function (e) {
  if (this.hp <= 0) return;
  const called = this.called || 0;
  if (called >= this.summons || this.hp > this.max_hp * (1 - (called + 1) / (this.summons + 1))) return;
  this.called = called + 1;
  Events.run('Say', { text: this.call_line }, this);
  Events.run('SpawnFoe', { foe: 'skeleton', count: this.summon_count }, this);
  Events.run('Shake', { amount: this.shake }, this);
  Events.run('PlaySound', { sound: 'summon' }, this);
});

// When he touches the player: a shove of bony shoulder.
when('skeleton-king', 'touch', function (e) {
  Events.run('Harm', { amount: this.shove }, this);
});

// When he dies: his ring, the sealed scroll and his gold, and a line saying so.
when('skeleton-king', 'die', function (e) {
  Events.run('Drop', { item: 'ring-of-the-dead-king', count: 1 }, this);
  Events.run('Drop', { item: 'sealed-scroll', count: 1 }, this);
  Events.run('Drop', { item: 'coin', count: this.coins }, this);
  Events.run('Tell', { text: this.fall_line }, this);
  Events.run('PlaySound', { sound: 'boss' }, this);
});

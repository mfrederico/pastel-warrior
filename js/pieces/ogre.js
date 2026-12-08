// The Bridge Ogre: a big rose-grey ogre with a club, wading in the river just below the bridge. Slow; it raises its club and slams,
// and a ring on the ground shows where the blow will land a beat before: step out of it. Drops the ogre tusk (the miller's quest) and gold.

// radius is how big it is (size scales its body); max_hp is its health; speed is how fast it plods; sight is how near the player must
// come before it hunts; leash is how far it follows from its lair; think is the seconds between two of its timers; slam_at is how near
// the player must be for a slam; slam_radius is the ring's size, slam_ahead how far in front of it the ring sits, slam_warn how long the
// ring shows before the blow (seconds); damage is what the blow takes, shake how hard the ground shakes; shove is what its touch takes; knock is how far a hit rocks it; fame is what killing it is worth; xp is the experience its first kill gives (each later kill of its kind gives less, CFG.XP);
// coins is the gold it drops; guard_line is what it growls when the player tries to cross its bridge; wades lets it walk in the river; unique means it stays dead in a saved run; color, legs, skin, hair, club
// and tusk are how it looks.
define('ogre', { brain: 'slam', wades: true, unique: true, radius: 30, size: 2, max_hp: 24, speed: 62, sight: 340, leash: 320, think: 1.5, slam_at: 150, slam_radius: 95, slam_ahead: 45, slam_warn: 0.9, damage: 9, shake: 9, shove: 3, knock: 40, fame: 8, xp: 40, coins: 10, guard_line: 'GRAH! My bridge! Nobody crosses!', color: '#d8b4c2', legs: '#a99aae', skin: '#e9c6cf', hair: '#8f7a96', club: '#b48a6a', tusk: '#fffaf0' });

// Each time its timer comes round while it hunts: near enough, it raises its club and a slam ring shows on the ground.
when('ogre', 'timer', function (e) {
  if (e.dist > this.slam_at) return;
  Events.run('Slam', { radius: this.slam_radius, warn: this.slam_warn, ahead: this.slam_ahead }, this);
});

// When the club comes down: the ground shakes, and whoever is still inside the ring is hurt.
when('ogre', 'slam', function (e) {
  Events.run('PlaySound', { sound: 'slam' }, this);
  Events.run('Shake', { amount: this.shake }, this);
  if (e.hit === 'yes') Events.run('Harm', { amount: this.damage }, this);
});

// When it touches the player: a shove of its shoulder.
when('ogre', 'touch', function (e) {
  Events.run('Harm', { amount: this.shove }, this);
});

// When it dies: its tusk and its hoard of coins.
when('ogre', 'die', function (e) {
  Events.run('Drop', { item: 'ogre-tusk', count: 1 }, this);
  Events.run('Drop', { item: 'coin', count: this.coins }, this);
  Events.run('PlaySound', { sound: 'boss' }, this);
});

// When the player tries to cross the bridge while it lives (the far half is sealed, CFG.SEAL): it growls its warning.
when('ogre', 'guard', function (e) {
  Events.run('Say', { text: this.guard_line }, this);
  Events.run('PlaySound', { sound: 'growl' }, this);
});

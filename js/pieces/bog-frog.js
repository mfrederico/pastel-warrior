// The bog frog: a fat, warty frog of the Sunken Marsh, moss green with a pale belly and bulging gold eyes. It hops about its pool; near
// the player it stops, squats and swells its throat while a dotted line on the ground shows where its tongue will lash (its warning),
// then lashes its long pink tongue out along that line: step out of it. A hit spoils the lash.

// brain hop: it moves in hops; radius is how big it is; max_hp is its health; sight is how near the player must come before it hunts;
// hop_time is the seconds between two hops, hop_len how long a hop lasts and hop_speed how fast it goes; think is the seconds between two
// of its timers (each may start a lash); range is how far its tongue reaches (its line on the ground is as long), tongue_w how wide the
// tongue's line hits; tongue_warn is how long it squats, aimed, before the lash (seconds); damage is what the tongue takes, touch what
// bumping it does; knock is how hard a hit throws it back; fame is what it is worth; xp is the experience its first kill gives (each
// later kill of its kind gives less, CFG.XP); coin_chance and coins are its drop; color, belly, eye and tongue are how it looks.
define('bog-frog', { brain: 'hop', radius: 16, max_hp: 5, sight: 380, hop_time: 1.3, hop_len: 0.35, hop_speed: 160, think: 1.6, range: 170, tongue_w: 12, tongue_warn: 0.75,
  damage: 4, touch: 1, knock: 240, fame: 4, xp: 9, coin_chance: 0.5, coins: 2, color: '#8fcf8a', belly: '#e9f3bf', eye: '#ffd86b', tongue: '#ff8fb1' });

// Each time its timer comes round while it hunts: in reach of its tongue, it squats and aims (the dotted line), with a croak.
when('bog-frog', 'timer', function (e) {
  if (e.dist > this.range + 30) return;
  Events.run('Aim', { time: this.tongue_warn }, this);
  Events.run('PlaySound', { sound: 'croak' }, this);
});

// When the aim is done: the tongue lashes out along the line.
when('bog-frog', 'loose', function (e) {
  Events.run('Lash', { reach: this.range, width: this.tongue_w }, this);
  Events.run('PlaySound', { sound: 'lash' }, this);
});

// When the tongue is out: whoever still stood on its line is struck.
when('bog-frog', 'lash', function (e) {
  if (e.hit === 'yes') Events.run('Harm', { amount: this.damage }, this);
});

// When it touches the player: a wet bump.
when('bog-frog', 'touch', function (e) {
  Events.run('Harm', { amount: this.touch }, this);
});

// When it dies: a last croak, and maybe a few coins from the mud.
when('bog-frog', 'die', function (e) {
  Events.run('PlaySound', { sound: 'splat' }, this);
  if (Math.random() < this.coin_chance) Events.run('Drop', { item: 'coin', count: this.coins }, this);
});

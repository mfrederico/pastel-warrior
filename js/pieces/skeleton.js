// The skeleton: a rattling archer of old bones in the Graveyard. It keeps its distance like a goblin, but before each arrow it stops and
// raises its bow (its warning: it stands still, the bow drawn, and a dotted line on the ground shows where the arrow will fly), then
// looses along that line: step out of it.

// brain archer: it keeps its distance; radius is how big it is; max_hp is its health; speed is how fast it walks; sight is how near the
// player must come before it hunts; keep_at is how far off it likes to stand; flee_at is how near is too near (it backs off); range is how
// far it shoots; think is the seconds between two of its timers (each may start a draw); draw_time is how long it holds the bow raised
// before it looses (seconds); damage is what its touch takes; knock is how hard a hit throws it back (a hit spoils its draw); fame is what
// it is worth; xp is the experience its first kill gives (each later kill of its kind gives less, CFG.XP); coin_chance and coins are its
// drop; bone, shade and bow are how it looks; color is the puff when it falls.
define('skeleton', { brain: 'archer', radius: 14, max_hp: 5, speed: 90, sight: 460, keep_at: 300, flee_at: 140, range: 440, think: 2.0, draw_time: 0.8,
  damage: 2, knock: 220, fame: 4, xp: 8, coin_chance: 0.6, coins: 2, bone: '#f4efe6', shade: '#d9d0c4', bow: '#b48a6a', color: '#f4efe6' });

// Each time its timer comes round while it hunts: in range, it raises its bow and draws, aimed where the player stands.
when('skeleton', 'timer', function (e) {
  if (e.dist > this.range) return;
  Events.run('Aim', { time: this.draw_time }, this);
  Events.run('PlaySound', { sound: 'creak' }, this);
});

// When the draw is done: it looses an arrow along the line it aimed.
when('skeleton', 'loose', function (e) {
  Events.run('ShootAt', { item: 'arrow' }, this);
});

// When it touches the player: a jab of its bony elbow.
when('skeleton', 'touch', function (e) {
  Events.run('Harm', { amount: this.damage }, this);
});

// When it dies: it falls apart in a rattle of bones, and maybe a few coins.
when('skeleton', 'die', function (e) {
  Events.run('PlaySound', { sound: 'rattle' }, this);
  if (Math.random() < this.coin_chance) Events.run('Drop', { item: 'coin', count: this.coins }, this);
});

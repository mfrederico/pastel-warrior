// The ice wolf: a pale frost-white wolf with icicles down its back, in packs in the Frostpine Pass. Bigger and quicker than the forest's
// thornwolf. It circles at a distance, then crouches (its warning: it drops low and a line shows where it will go) and lunges straight:
// step sideways.

// brain lunge: it circles, crouches and lunges; radius is how big it is; max_hp is its health; speed is how fast it circles; sight is how
// near the player must come before it hunts; circle_at is how far off it circles; think is the seconds between two of its timers (each may
// start a lunge); lunge_range is how near it must be to lunge; crouch_time is how long it crouches first (seconds); lunge_speed and
// lunge_time are the lunge's speed and length; damage is what its bite takes; knock is how hard a hit throws it back; fame is what it is
// worth; xp is the experience its first kill gives (each later kill of its kind gives less, CFG.XP); coin_chance, coins and berry_chance
// are its drops; color and icicles are how it looks.
define('ice-wolf', { brain: 'lunge', radius: 18, max_hp: 8, speed: 145, sight: 420, circle_at: 175, think: 1.3, lunge_range: 300, crouch_time: 0.55, lunge_speed: 600, lunge_time: 0.34,
  damage: 7, knock: 240, fame: 5, xp: 12, coin_chance: 0.6, coins: 3, berry_chance: 0.15, color: '#e6eefa', icicles: '#9fd4f5' });

// Each time its timer comes round while it hunts: near enough, it crouches and lunges at where the player is.
when('ice-wolf', 'timer', function (e) {
  if (e.dist > this.lunge_range) return;
  Events.run('Lunge', { crouch: this.crouch_time, speed: this.lunge_speed, time: this.lunge_time }, this);
  Events.run('PlaySound', { sound: 'lunge' }, this);
});

// When it touches the player (a lunge that lands, a bump): it bites, and springs back.
when('ice-wolf', 'touch', function (e) {
  Events.run('Harm', { amount: this.damage }, this);
  Events.run('Knock', { force: this.knock }, this);
});

// When it dies: a yelp, maybe coins, maybe a heart berry.
when('ice-wolf', 'die', function (e) {
  Events.run('PlaySound', { sound: 'yelp' }, this);
  if (Math.random() < this.coin_chance) Events.run('Drop', { item: 'coin', count: this.coins }, this);
  if (Math.random() < this.berry_chance) Events.run('Drop', { item: 'berry', count: 1 }, this);
});

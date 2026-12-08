// The thornwolf: a lilac voxel wolf with pink thorns down its back, in packs in the deep forest. It circles at a distance, then
// crouches (its warning: it drops low and a line shows where it will go) and lunges straight: step sideways.

// radius is how big it is; max_hp is its health; speed is how fast it circles; sight is how near the player must come before it hunts;
// circle_at is how far off it circles; think is the seconds between two of its timers (each may start a lunge); lunge_range is how
// near it must be to lunge; crouch_time is how long it crouches first (seconds); lunge_speed and lunge_time are the lunge's speed and
// length; damage is what its bite takes; knock is how hard a hit throws it back; fame is what it is worth; xp is the experience its first kill gives (each later kill of its kind gives less, CFG.XP); leafsteel_chance,
// coin_chance and berry_chance are its drops; coins is how many coins; color and thorn are how it looks.
define('thornwolf', { brain: 'lunge', radius: 17, max_hp: 5, speed: 130, sight: 400, circle_at: 170, think: 1.4, lunge_range: 280, crouch_time: 0.6, lunge_speed: 560, lunge_time: 0.34, damage: 6, knock: 240, fame: 3, xp: 5, leafsteel_chance: 0.45, coin_chance: 0.7, coins: 2, berry_chance: 0.2, color: '#c7b3ea', thorn: '#ff9fc4' });

// Each time its timer comes round while it hunts: near enough, it crouches and lunges at where the player is.
when('thornwolf', 'timer', function (e) {
  if (e.dist > this.lunge_range) return;
  Events.run('Lunge', { crouch: this.crouch_time, speed: this.lunge_speed, time: this.lunge_time }, this);
  Events.run('PlaySound', { sound: 'lunge' }, this);
});

// When it touches the player (a lunge that lands, a bump): it bites, and springs back.
when('thornwolf', 'touch', function (e) {
  Events.run('Harm', { amount: this.damage }, this);
  Events.run('Knock', { force: this.knock }, this);
});

// When it dies: maybe leafsteel, maybe coins, maybe a heart berry.
when('thornwolf', 'die', function (e) {
  Events.run('PlaySound', { sound: 'yelp' }, this);
  if (Math.random() < this.leafsteel_chance) Events.run('Drop', { item: 'leafsteel', count: 1 }, this);
  if (Math.random() < this.coin_chance) Events.run('Drop', { item: 'coin', count: this.coins }, this);
  if (Math.random() < this.berry_chance) Events.run('Drop', { item: 'berry', count: 1 }, this);
});

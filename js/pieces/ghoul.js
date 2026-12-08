// The ghoul: a hunched, grey-green thing in rags that shambles out of the Graveyard's plots in twos and threes. Near the player it
// crouches low (its warning: it drops down and a line shows on the ground where it will land), then leaps at them through the air and
// rakes with its claws: step aside.

// brain chase: it shambles straight at the player; radius is how big it is; max_hp is its health; speed is how fast it shambles; sight is
// how near the player must come before it hunts; think is the seconds between two of its timers (each may start a leap); leap_range is how
// near it must be to leap; crouch_time is how long it crouches first (seconds); leap_speed and leap_time are the leap's speed and length;
// leap is how high it arcs; damage is what its claws take; knock is how hard a hit throws it back; fame is what it is worth; xp is the
// experience its first kill gives (each later kill of its kind gives less, CFG.XP); coin_chance and coins are its drop; skin, rags, legs
// and hair are how it looks; color is the puff when it falls.
define('ghoul', { brain: 'chase', radius: 16, max_hp: 7, speed: 85, sight: 340, think: 1.3, leap_range: 250, crouch_time: 0.7, leap_speed: 500, leap_time: 0.42, leap: 46,
  damage: 4, knock: 200, fame: 4, xp: 9, coin_chance: 0.6, coins: 3, skin: '#b9d3b4', rags: '#9d93ad', legs: '#8a7f99', hair: '#7d7290', color: '#b9d3b4' });

// Each time its timer comes round while it hunts: near enough, it crouches with a snarl and leaps at where the player is.
when('ghoul', 'timer', function (e) {
  if (e.dist > this.leap_range) return;
  Events.run('Lunge', { crouch: this.crouch_time, speed: this.leap_speed, time: this.leap_time }, this);
  Events.run('PlaySound', { sound: 'snarl' }, this);
});

// When it touches the player (a leap that lands, a bump): its claws rake, and it springs back.
when('ghoul', 'touch', function (e) {
  Events.run('Harm', { amount: this.damage }, this);
  Events.run('Knock', { force: this.knock }, this);
  Events.run('PlaySound', { sound: 'rake' }, this);
});

// When it dies: a last groan, and maybe a few grave-coins.
when('ghoul', 'die', function (e) {
  Events.run('PlaySound', { sound: 'groan' }, this);
  if (Math.random() < this.coin_chance) Events.run('Drop', { item: 'coin', count: this.coins }, this);
});

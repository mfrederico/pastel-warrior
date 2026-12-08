// The ghost: a pale, hooded wisp that drifts alone over the Graveyard, so faint it is hard to see. Near the player it fades in (its
// warning: it hangs still with a low moan while it grows solid), then rushes at them for a moment; its touch chills. Then it fades out
// again. Only a ghost that has faded in can touch (js/foes.js). The gravedigger wants eight of them laid to rest.

// radius is how big it is; max_hp is its health; speed is how fast it rushes once it has faded in, drift the share of that it drifts at
// while faint; fly is how high it floats; faint is how much of it shows while faded (0 none, 1 all); sight is how near the player must
// come before it haunts them; think is the seconds between two of its timers; haunt_at is how near the player must be before it fades in;
// fade_time is how long fading in takes (seconds), stay how long it stays seen and rushing; damage is what its chill touch takes; knock is
// how hard a hit throws it back; fame is what it is worth; xp is the experience its first kill gives (each later kill of its kind gives
// less, CFG.XP); coin_chance and coins are its drop; color, hood and eye are how it looks.
define('ghost', { brain: 'haunt', radius: 15, max_hp: 4, speed: 170, drift: 0.35, fly: 14, faint: 0.18, sight: 320, think: 1.2, haunt_at: 190, fade_time: 0.8, stay: 1.6,
  damage: 3, knock: 200, fame: 3, xp: 7, coin_chance: 0.5, coins: 2, color: '#f4f0ff', hood: '#e3dcf5', eye: '#6d5b8f' });

// Each time its timer comes round while it haunts: near enough and not already seen, it fades in with a moan, then rushes.
when('ghost', 'timer', function (e) {
  if (e.dist > this.haunt_at) return;
  if (Events.know('self.seen', this) === 'yes') return;
  Events.run('FadeIn', { time: this.fade_time, stay: this.stay }, this);
  Events.run('PlaySound', { sound: 'moan' }, this);
});

// When it touches the player (only once faded in): a chill that hurts, and it backs off.
when('ghost', 'touch', function (e) {
  Events.run('Harm', { amount: this.damage }, this);
  Events.run('Knock', { force: this.knock }, this);
  Events.run('PlaySound', { sound: 'chill' }, this);
});

// When it is laid to rest: a fading wail, and maybe a few coins it was buried with.
when('ghost', 'die', function (e) {
  Events.run('PlaySound', { sound: 'wail' }, this);
  if (Math.random() < this.coin_chance) Events.run('Drop', { item: 'coin', count: this.coins }, this);
});

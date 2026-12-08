// The slime: a mint, wobbling cube near town. It hops at the player in bursts and hurts on touch: the first thing a beggar
// fights, with a sling if need be. It drops gel (the baker wants it), and now and then a coin or a heart berry.

// radius is how big it is; max_hp is its health; sight is how near the player must come before it hunts; hop_time is the seconds
// between two hops, hop_len how long a hop lasts and hop_speed how fast it goes; think is the seconds between two of its timers;
// damage is what its touch takes from the player; knock is how hard a hit throws it back; fame is what it is worth; xp is the experience its first kill gives (each later kill of its kind gives less, CFG.XP);
// gel_chance, coin_chance and berry_chance are its drops; color and shine are how it looks.
define('slime', { brain: 'hop', radius: 15, max_hp: 3, sight: 300, hop_time: 1.1, hop_len: 0.4, hop_speed: 170, think: 2, damage: 3, knock: 280, fame: 1, xp: 3, gel_chance: 0.8, coin_chance: 0.5, berry_chance: 0.15, color: '#a8ecc0', shine: '#dcfbe6' });

// When it touches the player: it hurts them and bounces back off.
when('slime', 'touch', function (e) {
  Events.run('Harm', { amount: this.damage }, this);
  Events.run('Knock', { force: this.knock }, this);
});

// When it dies: gel, maybe a coin, maybe a heart berry.
when('slime', 'die', function (e) {
  Events.run('PlaySound', { sound: 'splat' }, this);
  if (Math.random() < this.gel_chance) Events.run('Drop', { item: 'gel', count: 1 }, this);
  if (Math.random() < this.coin_chance) Events.run('Drop', { item: 'coin', count: 1 }, this);
  if (Math.random() < this.berry_chance) Events.run('Drop', { item: 'berry', count: 1 }, this);
});

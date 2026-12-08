// The northern archer: a bowman of the Army of the North in a green-grey coat and a fur cap, behind the soldiers of the later waves. He keeps
// his distance; before each arrow he stops and raises his bow (his warning: a dotted line on the ground shows where the arrow will fly),
// then looses along it: step out of it, or get in close (a hit spoils his draw).

// brain archer: he keeps his distance; radius is how big he is; max_hp is his health; speed is how fast he walks; sight is how near the player
// must come before he hunts; leash is how far from the gate he follows; keep_at is how far off he likes to stand; flee_at is how near is too
// near (he backs off); range is how far he shoots; think is the seconds between two of his timers (each may start a draw); draw_time is how
// long he holds the bow raised before he looses (seconds); damage is what his touch takes; knock is how hard a hit throws him back; fame is
// what he is worth; xp is the experience his first kill gives; coin_chance and coins are his drop; tunic, legs, hat and bow are how he
// looks; color is the puff when he falls.
define('north-archer', { brain: 'archer', radius: 14, max_hp: 8, speed: 85, sight: 600, leash: 3000, keep_at: 330, flee_at: 150, range: 460, think: 2.2, draw_time: 0.85,
  damage: 2, knock: 220, fame: 5, xp: 10, coin_chance: 0.5, coins: 2, tunic: '#a7b8a0', legs: '#7f8f86', hat: '#c9b49a', bow: '#b48a6a', color: '#a7b8a0' });

// Each time his timer comes round while he hunts: in range, he raises his bow and draws, aimed where the player stands.
when('north-archer', 'timer', function (e) {
  if (e.dist > this.range) return;
  Events.run('Aim', { time: this.draw_time }, this);
  Events.run('PlaySound', { sound: 'creak' }, this);
});

// When the draw is done: he looses an arrow along the line he aimed.
when('north-archer', 'loose', function (e) {
  Events.run('ShootAt', { item: 'arrow' }, this);
});

// When he touches the player: a shove of his bow.
when('north-archer', 'touch', function (e) {
  Events.run('Harm', { amount: this.damage }, this);
});

// When he falls: maybe a few coins.
when('north-archer', 'die', function (e) {
  if (Math.random() < this.coin_chance) Events.run('Drop', { item: 'coin', count: this.coins }, this);
});

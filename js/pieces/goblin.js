// The goblin archer: a small green goblin in a peach hood with a bow, in the far clearings (and the Graveyard). It keeps its distance,
// and before each arrow it stops and raises its bow (its warning: the bow drawn, a dotted line on the ground where the arrow will fly),
// then looses along that line; it runs if you close in.

// radius is how big it is; max_hp is its health; speed is how fast it walks; sight is how near the player must come before it hunts;
// keep_at is how far off it likes to stand; flee_at is how near is too near (it runs); range is how far it shoots; think is the
// seconds between two of its timers (each may start a draw); draw_time is how long it holds the bow raised before it looses (seconds;
// a hit spoils the draw); damage is what its touch takes; knock is how hard a hit throws it back;
// fame is what it is worth; xp is the experience its first kill gives (each later kill of its kind gives less, CFG.XP); shard_chance, moonstone_chance and coin_chance are its drops; ledger_chance is the chance it carries the merchant's stolen ledger (dropped only while that quest wants it); coins is how many coins; hood, legs, skin
// and bow are how it looks; color is the puff when it falls.
define('goblin', { brain: 'archer', radius: 14, max_hp: 4, speed: 110, sight: 460, keep_at: 280, flee_at: 150, range: 430, think: 1.8, draw_time: 0.6, damage: 3, knock: 220, fame: 4, xp: 6, shard_chance: 0.45, moonstone_chance: 0.2, coin_chance: 0.8, ledger_chance: 0.5, coins: 3, hood: '#ffc6a5', legs: '#b7a3c9', skin: '#c6e8a8', bow: '#d6a87c', color: '#ffc6a5' });

// Each time its timer comes round while it hunts: in range, it raises its bow and draws, aimed where the player stands.
when('goblin', 'timer', function (e) {
  if (e.dist > this.range) return;
  Events.run('Aim', { time: this.draw_time }, this);
  Events.run('PlaySound', { sound: 'creak' }, this);
});

// When the draw is done: it looses an arrow along the line it aimed.
when('goblin', 'loose', function (e) {
  Events.run('ShootAt', { item: 'arrow' }, this);
});

// When it touches the player: a jab with the bow.
when('goblin', 'touch', function (e) {
  Events.run('Harm', { amount: this.damage }, this);
});

// When it dies: maybe an ember shard, maybe a moonstone, maybe coins; and, while the merchant's quest still wants it, maybe the stolen ledger.
when('goblin', 'die', function (e) {
  Events.run('PlaySound', { sound: 'squawk' }, this);
  if (Math.random() < this.shard_chance) Events.run('Drop', { item: 'ember-shard', count: 1 }, this);
  if (Math.random() < this.moonstone_chance) Events.run('Drop', { item: 'moonstone', count: 1 }, this);
  if (Math.random() < this.coin_chance) Events.run('Drop', { item: 'coin', count: this.coins }, this);
  if (Math.random() < this.ledger_chance) Events.run('DropForQuest', { item: 'stolen-ledger' }, this);
});

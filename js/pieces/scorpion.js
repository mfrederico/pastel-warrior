// The scorpion: a sand-gold scorpion of the Desert, in camps of two or three. It scuttles at the player, and up close it rears its tail up
// over its back (its warning: a small ring shows on the ground in front of it where the sting will land), then stings. A sting that lands
// hurts and poisons (the poison bites every second for a while: js/status.js). It may drop a stinger while the guard captain wants them.

// radius is how big it is; max_hp is its health; speed is how fast it scuttles; sight is how near the player must come before it hunts;
// think is the seconds between two of its timers; sting_at is how near the player must be for a sting; sting_radius is the ring's size,
// sting_ahead how far in front of it the ring sits, tail_time how long its tail is up first (seconds); damage is what a sting takes,
// poison what each bite of its poison takes and poison_time for how many seconds it bites; nip is what its touch takes; knock is how hard
// a hit throws it back; fame is what it is worth; xp is the experience its first kill gives (each later kill of its kind gives less,
// CFG.XP); stinger_chance is how likely it drops a stinger (only while the captain's quest wants more); color, claw, tail and tip are how it looks.
define('scorpion', { radius: 15, max_hp: 6, speed: 95, sight: 280, think: 1.1, sting_at: 95, sting_radius: 32, sting_ahead: 38, tail_time: 0.6, damage: 2, poison: 1, poison_time: 5, nip: 1, knock: 220, fame: 2, xp: 6, stinger_chance: 0.6,
  color: '#f0c48a', claw: '#e0a86a', tail: '#e8b47a', tip: '#b46aa8' });

// Each time its timer comes round while it hunts: near enough, it rears its tail and the sting's ring shows.
when('scorpion', 'timer', function (e) {
  if (e.dist > this.sting_at) return;
  Events.run('Slam', { radius: this.sting_radius, warn: this.tail_time, ahead: this.sting_ahead }, this);
  Events.run('PlaySound', { sound: 'tail' }, this);
});

// When the tail strikes (the end of its Slam): whoever is still inside the ring is hurt and poisoned.
when('scorpion', 'slam', function (e) {
  Events.run('PlaySound', { sound: 'sting' }, this);
  if (e.hit !== 'yes') return;
  Events.run('Harm', { amount: this.damage }, this);
  Events.run('Poison', { amount: this.poison, time: this.poison_time }, this);
});

// When it touches the player: a nip of its claws, and it backs off.
when('scorpion', 'touch', function (e) {
  Events.run('Harm', { amount: this.nip }, this);
  Events.run('Knock', { force: this.knock }, this);
});

// When it dies: a crunch, and maybe a stinger for the guard captain.
when('scorpion', 'die', function (e) {
  Events.run('PlaySound', { sound: 'crunch' }, this);
  if (Math.random() < this.stinger_chance) Events.run('DropForQuest', { item: 'scorpion-stinger' }, this);
});

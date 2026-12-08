// The dust wraith: a hooded funnel of sand that drifts alone over the Desert. Near the player it spins up faster and wider (its warning:
// a ring of swirling dust shows round it on the ground), then bursts in a gust. Caught in it, the player is hurt and dried out: their
// most hit points drop until they drink at the City's fountain or the town's well (js/status.js).

// radius is how big it is; max_hp is its health; speed is how fast it drifts; fly is how high it floats; sight is how near the player
// must come before it hunts; think is the seconds between two of its timers; swirl_at is how near the player must be for a gust;
// swirl_radius is the ring's size and swirl_time how long it spins up first (seconds); damage is what the gust takes and dry how many
// of the most hit points it dries away; brush is what its touch takes; knock is how hard a hit throws it back; fame is what it is worth;
// xp is the experience its first kill gives (each later kill of its kind gives less, CFG.XP); color, dust, hood and eye are how it looks.
define('dust-wraith', { radius: 16, max_hp: 5, speed: 75, fly: 10, sight: 300, think: 1.4, swirl_at: 120, swirl_radius: 90, swirl_time: 1.0, damage: 1, dry: 3, brush: 1, knock: 180, fame: 3, xp: 8,
  color: '#d9b88c', dust: '#c49a6c', hood: '#d9c0e8', eye: '#7a5f9a' });

// Each time its timer comes round while it hunts: near enough, it spins up and the ring of dust shows round it.
when('dust-wraith', 'timer', function (e) {
  if (e.dist > this.swirl_at) return;
  Events.run('Slam', { radius: this.swirl_radius, warn: this.swirl_time, ahead: 0 }, this);
  Events.run('PlaySound', { sound: 'whirl' }, this);
});

// When the gust bursts (the end of its Slam): whoever is still inside the ring is hurt and dried out.
when('dust-wraith', 'slam', function (e) {
  Events.run('PlaySound', { sound: 'gust' }, this);
  if (e.hit !== 'yes') return;
  Events.run('Harm', { amount: this.damage }, this);
  Events.run('Desiccate', { amount: this.dry }, this);
  Events.run('Tell', { text: 'Parched! Your most hit points drop until you drink.' }, this);
});

// When it touches the player: a brush of grit.
when('dust-wraith', 'touch', function (e) {
  Events.run('Harm', { amount: this.brush }, this);
  Events.run('Knock', { force: this.knock }, this);
});

// When it dies: it falls apart in a hiss of sand.
when('dust-wraith', 'die', function (e) {
  Events.run('PlaySound', { sound: 'gust' }, this);
});

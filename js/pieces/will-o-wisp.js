// The will-o'-wisp: a small pale-green flame floating over the Sunken Marsh, dim and drifting. Near the player it hangs still and glows
// brighter and brighter with a rising hum (its warning), then darts at them in a straight rush and burns; only a wisp at full glow can
// touch (it shares the ghost's way of moving, js/foes.js: its glow is how faded in it is). Then it dims again.

// brain haunt: it drifts, glows up and darts; radius is how big it is; max_hp is its health; speed is how fast it darts, drift the share of
// that it drifts at while dim; fly is how high it floats; faint is how bright it glows while dim (0 none, 1 full); sight is how near the
// player must come before it hunts; think is the seconds between two of its timers; dart_at is how near the player must be before it
// glows up; glow_time is how long glowing up takes (seconds), dart how long it darts; damage is what its burn takes; knock is how hard a
// hit throws it back; fame is what it is worth; xp is the experience its first kill gives; coin_chance and coins are its drop; color
// (its flame), core and halo are how it looks.
define('will-o-wisp', { brain: 'haunt', radius: 11, max_hp: 3, speed: 280, drift: 0.3, fly: 26, faint: 0.3, sight: 400, think: 1.1, dart_at: 230, glow_time: 0.9, dart: 0.7,
  damage: 3, knock: 240, fame: 4, xp: 8, coin_chance: 0.4, coins: 3, color: '#c9f5b0', core: '#ffffff', halo: '#b5f0d0' });

// Each time its timer comes round while it hunts: near enough and not already glowing, it glows up with a hum, then darts.
when('will-o-wisp', 'timer', function (e) {
  if (e.dist > this.dart_at) return;
  if (Events.know('self.seen', this) === 'yes') return;
  Events.run('FadeIn', { time: this.glow_time, stay: this.dart }, this);
  Events.run('PlaySound', { sound: 'hum' }, this);
});

// When it touches the player (only at full glow): a burn, and it bounces off.
when('will-o-wisp', 'touch', function (e) {
  Events.run('Harm', { amount: this.damage }, this);
  Events.run('Knock', { force: this.knock }, this);
  Events.run('PlaySound', { sound: 'sizzle' }, this);
});

// When it is put out: a soft pop, and maybe a few coins it lured someone from.
when('will-o-wisp', 'die', function (e) {
  Events.run('PlaySound', { sound: 'pop' }, this);
  if (Math.random() < this.coin_chance) Events.run('Drop', { item: 'coin', count: this.coins }, this);
});

// A spear guard of Highcrest: a pale-blue tabard, a silver helm, a pink round shield and a long spear. Two stand outside the City's south gate.
// Without the key to the city (needs) they bar the gate: a player pushing in is told to halt; one standing in the gate's mouth sees a guard
// draw the spear back and lower it, its line on the ground showing where it will strike, then the jab. A talk shows them the key, or tries
// their patience: a throw of let_chance plus what the player's charisma adds (player.guard_leniency) talks them round for the run.

// radius is how wide they are; tunic, legs, hat, hat_height, shield, spear and tip dress them; needs is the key item that opens their gate;
// watch is how near the player must be before they keep an eye on the gate, think the seconds between two looks; thrust_reach,
// thrust_width and thrust_warn are the jab's length, its width and the warning before it (seconds); damage is what the jab takes,
// shove_speed and shove_time how hard and how long it pushes the player back; let_chance is a talk's chance of talking them round with no
// charisma to speak of, talk_wait the seconds before they will hear another; prompt is the tag over them; halt_line, welcome_line,
// let_line, refuse_line, wait_line and passed_line are what they say.
define('spear-guard', { radius: 14, tunic: '#b9c8f0', legs: '#8f9cc4', hat: '#e4e8f2', hat_height: 8, shield: '#ff9fc4', spear: '#c9a27c', tip: '#f4f6fb', needs: 'city-key',
  watch: 260, think: 0.6, thrust_reach: 110, thrust_width: 40, thrust_warn: 0.75, damage: 3, shove_speed: 520, shove_time: 0.2, let_chance: 0.1, talk_wait: 4, prompt: 'Talk',
  halt_line: 'Halt! None pass without the key to the city.', welcome_line: 'The key to the city! Welcome to Highcrest.', let_line: 'Ha! A silver tongue. Go on in, then.',
  refuse_line: 'Nice try. Bring the key to the city.', wait_line: 'I said no. Move along.', passed_line: 'Welcome back to Highcrest.' });

// Each time it looks at the gate: a player standing in the gate's mouth without leave to pass gets the spear (the warning, then the jab).
when('spear-guard', 'timer', function (e) {
  if (e.barred !== 'yes' || e.in_gate !== 'yes') return;
  Events.run('Thrust', { reach: this.thrust_reach, width: this.thrust_width, warn: this.thrust_warn }, this);
  Events.run('Say', { text: this.halt_line }, this);
});

// When the spear jabs: a thrust's whoosh, and a player still in its line is hurt and pushed away from the guard.
when('spear-guard', 'thrust', function (e) {
  Events.run('PlaySound', { sound: 'thrust' }, this);
  if (e.hit !== 'yes') return;
  Events.run('Harm', { amount: this.damage }, this);
  Events.run('Shove', { speed: this.shove_speed, time: this.shove_time }, this);
});

// When the player pushes at the gate it bars: halt!
when('spear-guard', 'block', function (e) {
  Events.run('Say', { text: this.halt_line }, this);
  Events.run('PlaySound', { sound: 'halt' }, this);
});

// When the player talks to it: the key to the city (or leave already given) is welcomed; otherwise, unless asked again too soon, a throw of
// let_chance plus the player's charisma decides between letting them through for the run and a no.
when('spear-guard', 'use', function (e) {
  const pass = Events.know('self.pass', this);
  if (pass === 'key') { Events.run('Say', { text: this.welcome_line }, this); Events.run('PlaySound', { sound: 'talk' }, this); return; }
  if (pass === 'let') { Events.run('Say', { text: this.passed_line }, this); Events.run('PlaySound', { sound: 'talk' }, this); return; }
  const now = Events.know('game.time', this);
  if (this.talked_at !== undefined && now - this.talked_at < this.talk_wait) { Events.run('Say', { text: this.wait_line }, this); Events.run('PlaySound', { sound: 'shoo' }, this); return; }
  this.talked_at = now;
  if (Math.random() < this.let_chance + Events.know('player.guard_leniency', this)) { Events.run('LetPass', {}, this); Events.run('Say', { text: this.let_line }, this); Events.run('PlaySound', { sound: 'unseal' }, this); return; }
  Events.run('Say', { text: this.refuse_line }, this);
  Events.run('PlaySound', { sound: 'shoo' }, this);
});

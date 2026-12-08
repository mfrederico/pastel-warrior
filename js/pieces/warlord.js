// The Warlord of the North: the last foe, a towering man in dark steel-blue plate under a white fur mantle, a horned helm, a great axe in his
// right hand and a tower shield on his left arm. He rides out of the camp after the last wave, his guard beside him. Up close he raises his
// axe while a ring shows on the ground, then cleaves down into it; further off he raises his shield (blows glance off it while it is up) and
// a line shows where he will charge, then charges along it. At half health he roars for his guard and more soldiers come. Beating him wins
// the run: the Army of the North breaks and Highcrest is saved.

// brain slam: he walks at the player and cleaves when near; unique means he stays beaten in a saved run; radius is how big he is (size scales
// his body); max_hp is his health; speed is how fast he strides; sight is how near the player must be before he turns on them; leash is how
// far from the gate he follows; think is the seconds between two of his timers; slam_at is how near the player must be for a cleave, else he
// charges; slam_radius is the ring's size, slam_ahead how far in front of him, slam_warn how long the ring shows (seconds); ring_color and
// ring_edge are the ring's colours; charge_range is how far off he still charges, raise_time how long his shield is up first (seconds),
// charge_speed and charge_time the charge's speed and length; shield means blows glance off while it is up, block_line what shows then;
// damage is the cleave's blow, bash his touch (a charge that lands); shake is how hard the ground shakes; knock is how far a hit rocks him;
// rage_at is the share of his health at which he roars, guards how many soldiers come, roar_line what he roars; fame is what he is worth;
// xp the experience; coins his gold; fall_line is told when he falls; color, mantle, helm, horn, axe and shield_color are how he looks.
define('warlord', { brain: 'slam', unique: true, radius: 30, size: 1.9, max_hp: 130, speed: 75, sight: 900, leash: 3000, think: 1.9, slam_at: 150, slam_radius: 115, slam_ahead: 40, slam_warn: 0.9,
  ring_color: '#ff9f9f', ring_edge: '#e8607f', charge_range: 520, raise_time: 0.8, charge_speed: 540, charge_time: 0.45, shield: true, block_line: 'Blocked!',
  damage: 12, bash: 8, shake: 9, knock: 10, rage_at: 0.5, guards: 3, roar_line: 'Shields! To me, the North!', fame: 150, xp: 300, coins: 60,
  fall_line: 'The Warlord of the North falls. His army throws down its spears and flees into the snow. Highcrest is saved!',
  color: '#5b6f9e', mantle: '#f4f8ff', helm: '#d9dee8', horn: '#fff4e0', axe: '#eef1f8', shield_color: '#8fa3c8' });

// Each time his timer comes round while he hunts: near, he raises his axe and a ring shows; further off, he raises his shield and charges.
when('warlord', 'timer', function (e) {
  if (e.dist <= this.slam_at) { Events.run('Slam', { radius: this.slam_radius, warn: this.slam_warn, ahead: this.slam_ahead }, this); return; }
  if (e.dist > this.charge_range) return;
  Events.run('Lunge', { crouch: this.raise_time, speed: this.charge_speed, time: this.charge_time }, this);
  Events.run('PlaySound', { sound: 'shield' }, this);
});

// When his axe comes down: the ground shakes, earth flies, and whoever is still inside the ring is hurt.
when('warlord', 'slam', function (e) {
  Events.run('PlaySound', { sound: 'slam' }, this);
  Events.run('Shake', { amount: this.shake }, this);
  Events.run('Burst', { color: this.mantle, count: 10 }, this);
  if (e.hit === 'yes') Events.run('Harm', { amount: this.damage }, this);
});

// After a hit has taken his health (the enemies' group): at rage_at of it, once, he roars and his guard comes running.
after('warlord', 'hit', function (e) {
  if (this.raged || this.hp <= 0 || this.hp > this.max_hp * this.rage_at) return;
  this.raged = true;
  Events.run('Say', { text: this.roar_line }, this);
  Events.run('SpawnFoe', { foe: 'north-soldier', count: this.guards }, this);
  Events.run('PlaySound', { sound: 'horn' }, this);
});

// When he touches the player (a charge that lands): his shield's weight.
when('warlord', 'touch', function (e) {
  Events.run('Harm', { amount: this.bash }, this);
});

// When he falls: his gold, the line saying so, the hero's tune, and the run is won.
when('warlord', 'die', function (e) {
  Events.run('Drop', { item: 'coin', count: this.coins }, this);
  Events.run('Tell', { text: this.fall_line }, this);
  Events.run('PlaySound', { sound: 'win' }, this);
  Events.run('Win', {}, this);
});

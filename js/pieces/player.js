// The beggar: the player. A nobody in a patched tunic who walks the pastel forest (WASD, the arrows, or a click on the ground),
// begs for coins, throws pebbles with a sling and, once the smith has sold them one, swings a sword.

// speed is how fast they walk (world units a second); max_hp is their full health in hit points (a whole number: every hurt and heal is counted in them); radius is how wide they are for bumping into things;
// start_gold is the gold in their pockets when a run starts; sling_reload is the seconds between two pebbles; safe_time is how long
// (seconds) after a hurt nothing can hurt them again (they blink); shake is how hard the screen shakes when they are hurt, crit_shake when their sword lands a critical hit.
define('player', { speed: 230, max_hp: 30, radius: 14, start_gold: 0, sling_reload: 0.35, safe_time: 0.9, shake: 6, crit_shake: 3 });

// When a run starts: full health, empty pockets, no fame or experience yet (level 1), every attribute at 1 and no point to spend, and a word about them.
when('player', 'spawn', function (e) {
  this.hp = this.max_hp;
  this.gold = this.start_gold;
  this.fame = 0;
  this.xp = 0;
  this.level = 1;
  this.points = 0;
  this.strength = 1;
  this.dexterity = 1;
  this.intelligence = 1;
  this.charisma = 1;
  Events.run('Say', { text: 'My pockets are empty...' }, this);
});

// When they try to swing with no sword: they say where to get one.
when('player', 'unarmed', function (e) {
  Events.run('Say', { text: 'No sword... the smith sells one.' }, this);
  Events.run('PlaySound', { sound: 'shoo' }, this);
});

// When there is no room for something (a pickup, a buy, an item taken off): the full sound and a word about it.
when('player', 'full', function (e) {
  Events.run('Say', { text: 'My bag is full!' }, this);
  Events.run('PlaySound', { sound: 'full' }, this);
});

// When something hurts them (a slime's touch, a wolf's bite, an arrow): they lose that many hit points, less the share their worn
// armour takes off, rounded to a whole number and never less than 1; the screen shakes, they blink for safe_time, and at 0 they die.
when('player', 'hit', function (e) {
  if (this.hp <= 0) return;
  const armour = Events.know('player.armour', this);
  this.hp = Math.max(0, this.hp - Math.max(1, Math.round((e.amount || 1) * (1 - armour))));
  Events.run('Shield', { time: this.safe_time }, this);
  Events.run('Shake', { amount: this.shake }, this);
  Events.run('PlaySound', { sound: 'hurt' }, this);
  if (this.hp <= 0) Events.fire('die', { by: e.source || 'harm' }, this);
});

// When poison bites (every second while it lasts: a scorpion's sting, js/status.js): they lose that many hit points, armour or not and
// without the blink of a hurt; at 0 they die.
when('player', 'poison', function (e) {
  if (this.hp <= 0) return;
  this.hp = Math.max(0, this.hp - Math.max(1, Math.round(e.amount || 1)));
  Events.run('PlaySound', { sound: 'poison' }, this);
  if (this.hp <= 0) Events.fire('die', { by: 'poison' }, this);
});

// When their experience reaches the next level: more most hit points (CFG.XP), a point to spend on an attribute (the level-up
// screen asks once the banner is gone), healed to full, a fanfare and a banner.
when('player', 'levelup', function (e) {
  Events.run('GrowHp', {}, this);
  Events.run('GivePoint', {}, this);
  Events.run('Heal', { amount: Events.know('player.max_hp', this) }, this);
  Events.run('PlaySound', { sound: 'levelup' }, this);
  Events.run('Banner', { text: 'Level ' + e.level + '!' }, this);
});

// When a point is spent on the level-up screen: that attribute goes up by one.
when('player', 'train', function (e) {
  Events.run('RaiseAttribute', { attribute: e.attribute }, this);
  Events.run('PlaySound', { sound: 'train' }, this);
});

// When their sword lands a critical hit (intelligence makes them likelier): a sharper sound and a little shake.
when('player', 'crit', function (e) {
  Events.run('PlaySound', { sound: 'crit' }, this);
  Events.run('Shake', { amount: this.crit_shake }, this);
});

// When they die: the run is over.
when('player', 'die', function (e) {
  Events.run('PlaySound', { sound: 'die' }, this);
  Events.run('EndRun', {}, this);
});

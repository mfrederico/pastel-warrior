// The Ring of Warding: a sky-blue ring from Highcrest's armoury, the Ring of Mending's better. It takes a little off every hit and heals
// whoever wears it, faster than the Ring of Mending.

// title is its name; slot is where it is worn; price is what the armourer asks; armour is the share of each hit it takes off (added to
// the armour worn); mend_every is how many seconds between two heals; heal is how much health each heal gives back; color is how it looks.
define('ring-of-warding', { title: 'Ring of Warding', slot: 'ring', price: 60, armour: 0.1, mend_every: 4, heal: 3, color: '#a9d8ff' });

// Each second it is worn (its timer): every mend_every seconds the wearer gets heal back.
when('ring-of-warding', 'timer', function (e) {
  if (e.n % this.mend_every !== 0) return;
  Events.run('Heal', { amount: this.heal }, this);
  Events.run('PlaySound', { sound: 'mend' }, this);
});

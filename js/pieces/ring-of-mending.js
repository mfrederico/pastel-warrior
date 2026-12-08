// The Ring of Mending: a mint-green ring that slowly heals whoever wears it.

// title is its name; slot is where it is worn; price is its worth; mend_every is how many seconds between two heals; heal is how much health each heal gives back; color is how it looks.
define('ring-of-mending', { title: 'Ring of Mending', slot: 'ring', price: 35, mend_every: 6, heal: 3, color: '#9fdcb0' });

// Each second it is worn (its timer): every mend_every seconds the wearer gets heal back.
when('ring-of-mending', 'timer', function (e) {
  if (e.n % this.mend_every !== 0) return;
  Events.run('Heal', { amount: this.heal }, this);
  Events.run('PlaySound', { sound: 'mend' }, this);
});

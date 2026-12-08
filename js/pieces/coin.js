// A coin: a butter-yellow copper that pops out of a kind townsperson's hand (or a shaken bush) and rolls to the player when near.

// value is the gold it is worth; radius is how big it is; magnet is how near the player must come before it rolls to them.
define('coin', { value: 1, radius: 7, magnet: 90 });

// When the player picks it up: their gold grows by its value, a clink, and it is gone.
when('coin', 'pickup', function (e) {
  Events.run('GiveGold', { amount: this.value }, this);
  Events.run('PlaySound', { sound: 'coin' }, this);
  Events.run('Vanish', {}, this);
});

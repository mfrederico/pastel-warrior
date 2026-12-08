// A heart berry: a plump pink berry that drops from foes now and then. Walk over it and it heals.

// heal is how much health it gives back; radius is how big it is; magnet is how near the player must come before it rolls to them;
// shape and color are how it looks.
define('berry', { heal: 1, radius: 8, magnet: 70, shape: 'berry', color: '#ff8fb1' });

// When the player walks over it: health back, a happy chime, and it is gone.
when('berry', 'pickup', function (e) {
  Events.run('Heal', { amount: this.heal }, this);
  Events.run('PlaySound', { sound: 'pickup' }, this);
  Events.run('Vanish', {}, this);
});

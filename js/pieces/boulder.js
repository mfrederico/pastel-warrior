// A crystal boulder: what the Geode Golem rolls at the player, in a straight line. Big and slow enough to step out of; it hurts.

// speed is how fast it rolls; damage is what it takes from the player; life is how long it rolls before it crumbles (seconds); radius
// is how big it is; color is its crystal.
define('boulder', { speed: 250, damage: 6, life: 2.6, radius: 16, color: '#dccbf5' });

// When it is rolled: the grind of stone.
when('boulder', 'spawn', function (e) {
  Events.run('PlaySound', { sound: 'slam' }, this);
});

// When it strikes something (the player, a rock): it hurts the player for its damage, and crumbles.
when('boulder', 'strike', function (e) {
  Events.run('PlaySound', { sound: 'crash' }, this);
  Events.run('Damage', { amount: this.damage }, this);
  Events.run('Burst', { count: 6 }, this);
  Events.run('Vanish', {}, this);
});

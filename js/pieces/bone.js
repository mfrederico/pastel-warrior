// A bone: what the Skeleton King hurls at the player, spinning end over end in a straight line. Quick, but it flies straight: step aside.

// speed is how fast it flies; damage is what it takes from the player; life is how long it flies before it drops (seconds); radius is
// how big it is for hitting; color is the bone.
define('bone', { speed: 340, damage: 5, life: 1.8, radius: 8, color: '#f4efe6' });

// When it is thrown: a whirr through the air.
when('bone', 'spawn', function (e) {
  Events.run('PlaySound', { sound: 'whirl' }, this);
});

// When it strikes something (the player, a wall): it hurts the player for its damage, and clatters to bits.
when('bone', 'strike', function (e) {
  Events.run('PlaySound', { sound: 'clack' }, this);
  Events.run('Damage', { amount: this.damage }, this);
  Events.run('Burst', { count: 4 }, this);
  Events.run('Vanish', {}, this);
});

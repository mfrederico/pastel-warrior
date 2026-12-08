// A pebble: what the beggar's sling throws toward the pointer. Weak, but it keeps slimes off until there is a sword.

// speed is how fast it flies; damage is how hard it hits; life is how long it flies before it drops (seconds); radius is how big it is.
define('pebble', { speed: 520, damage: 1, life: 0.8, radius: 5 });

// When it is thrown: the sling's twang.
when('pebble', 'spawn', function (e) {
  Events.run('PlaySound', { sound: 'shoot' }, this);
});

// When it strikes something: it hits it for its damage, and it is gone.
when('pebble', 'strike', function (e) {
  Events.run('PlaySound', { sound: 'thud' }, this);
  Events.run('Damage', { amount: this.damage }, this);
  Events.run('Vanish', {}, this);
});

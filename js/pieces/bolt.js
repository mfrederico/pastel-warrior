// A magic bolt: what the sling throws while the Ring of Sparks is worn. Faster and harder than a pebble, and it crackles.

// speed is how fast it flies; damage is how hard it hits; life is how long it flies before it fizzles (seconds); radius is how big it is; color is how it glows.
define('bolt', { speed: 700, damage: 3, life: 0.7, radius: 6, color: '#fff3a0' });

// When it is thrown: the bolt's crackle.
when('bolt', 'spawn', function (e) {
  Events.run('PlaySound', { sound: 'bolt' }, this);
});

// When it strikes something: it hits it for its damage, and it is gone.
when('bolt', 'strike', function (e) {
  Events.run('PlaySound', { sound: 'zap' }, this);
  Events.run('Damage', { amount: this.damage }, this);
  Events.run('Vanish', {}, this);
});

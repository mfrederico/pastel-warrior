// An arrow: what a goblin archer looses at the player. Slow enough to dodge, and it hurts.

// speed is how fast it flies; damage is what it takes from the player; life is how long it flies before it drops (seconds);
// radius is how big it is for hitting; color is its shaft.
define('arrow', { speed: 380, damage: 6, life: 1.4, radius: 5, color: '#d6a87c' });

// When it is loosed: the bowstring's twang.
when('arrow', 'spawn', function (e) {
  Events.run('PlaySound', { sound: 'arrow' }, this);
});

// When it strikes something (the player, a tree): it hurts the player for its damage, and it is gone.
when('arrow', 'strike', function (e) {
  Events.run('PlaySound', { sound: 'thud' }, this);
  Events.run('Damage', { amount: this.damage }, this);
  Events.run('Vanish', {}, this);
});

// A block of ice: what the Frost Troll heaves over his head and throws at the player, tumbling through the air in a straight line along
// the dotted line he showed. Big and slow enough to step out of; it hurts.

// speed is how fast it flies; damage is what it takes from the player; life is how long it flies before it drops (seconds); radius is
// how big it is for hitting; color is its ice; arc is how high it rises mid-flight (drawn only).
define('ice-block', { speed: 300, damage: 7, life: 1.75, radius: 16, color: '#d6efff', arc: 40 });

// When it is thrown: a whoosh.
when('ice-block', 'spawn', function (e) {
  Events.run('PlaySound', { sound: 'whirl' }, this);
});

// When it strikes something (the player, a pine, a rock): it hurts the player for its damage, and shatters.
when('ice-block', 'strike', function (e) {
  Events.run('PlaySound', { sound: 'shatter' }, this);
  Events.run('Damage', { amount: this.damage }, this);
  Events.run('Burst', { count: 8 }, this);
  Events.run('Vanish', {}, this);
});

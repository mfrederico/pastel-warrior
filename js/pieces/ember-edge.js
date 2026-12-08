// The Ember Edge: a peach-orange blade with ember shards folded into the steel, glowing warm. Hits hard and reaches far; slower than
// the Bramble Blade. Forged by the smith (its recipe is in CFG.FORGE).

// title is its name; slot is where it is worn; price is its worth (the smith pays a share when it is sold); damage is how hard a swing
// hits; reach is how far the swing goes (world units); arc is how wide it sweeps (degrees); swing_time is how long a swing takes
// (seconds); fame is what forging it adds to the player's fame; length, width, blade and guard are how it looks in the hand (glow, 0
// to 1, how much it shines); color is its parcel on the ground and its square in the bag.
define('ember-edge', { title: 'Ember Edge', slot: 'weapon', price: 50, damage: 4, reach: 86, arc: 130, swing_time: 0.38, fame: 5, length: 50, width: 8, blade: '#ffb38a', guard: '#ffe58a', glow: 0.6, color: '#ffb38a' });

// When it is swung: the swish.
when('ember-edge', 'swing', function (e) {
  Events.run('PlaySound', { sound: 'swing' }, this);
});

// When the smith has just forged it: the ring of the anvil, and fame for the player.
when('ember-edge', 'forged', function (e) {
  Events.run('PlaySound', { sound: 'forge' }, this);
  Events.run('GiveFame', { amount: this.fame }, this);
});

// The Bramble Blade: the first forged sword, leafsteel hammered round a briar core, green and thorny. Longer and harder-hitting than
// the Twig Sword, a touch slower. Forged by the smith (its recipe is in CFG.FORGE).

// title is its name; slot is where it is worn; price is its worth (the smith pays a share when it is sold); damage is how hard a swing
// hits; reach is how far the swing goes (world units); arc is how wide it sweeps (degrees); swing_time is how long a swing takes
// (seconds); fame is what forging it adds to the player's fame; length, width, blade and guard are how it looks in the hand (glow, 0
// to 1, how much it shines); color is its parcel on the ground and its square in the bag.
define('bramble-blade', { title: 'Bramble Blade', slot: 'weapon', price: 24, damage: 3, reach: 76, arc: 125, swing_time: 0.34, fame: 5, length: 40, width: 7, blade: '#9fdcb0', guard: '#c9a7e0', glow: 0, color: '#9fdcb0' });

// When it is swung: the swish.
when('bramble-blade', 'swing', function (e) {
  Events.run('PlaySound', { sound: 'swing' }, this);
});

// When the smith has just forged it: the ring of the anvil, and fame for the player.
when('bramble-blade', 'forged', function (e) {
  Events.run('PlaySound', { sound: 'forge' }, this);
  Events.run('GiveFame', { amount: this.fame }, this);
});

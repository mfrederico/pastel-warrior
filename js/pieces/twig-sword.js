// The Twig Sword: the first sword, bought from the smith. A whittled blade bound with twine: short, light and quick.

// title is its name; slot is where it is worn; price is what the smith asks (and sells on from); damage is how hard a swing hits;
// reach is how far the swing goes (world units); arc is how wide it sweeps (degrees); swing_time is how long a swing takes (seconds);
// length, width and blade are how it looks in the hand; color is its parcel on the ground and its square in the bag.
define('twig-sword', { title: 'Twig Sword', slot: 'weapon', price: 8, damage: 2, reach: 64, arc: 120, swing_time: 0.3, length: 28, width: 5, blade: '#e9d3a8', color: '#e9d3a8' });

// When it is swung: the swish.
when('twig-sword', 'swing', function (e) {
  Events.run('PlaySound', { sound: 'swing' }, this);
});

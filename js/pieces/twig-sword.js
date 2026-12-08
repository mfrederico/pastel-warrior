// The Twig Sword: the first sword, bought from the smith. A whittled blade bound with twine: short, light and quick.

// title is its name; damage is how hard a swing hits; reach is how far the swing goes (world units); arc is how wide it sweeps
// (degrees); swing_time is how long a swing takes (seconds); length, width and blade are how it looks in the hand.
define('twig-sword', { title: 'Twig Sword', damage: 2, reach: 64, arc: 120, swing_time: 0.3, length: 28, width: 5, blade: '#e9d3a8' });

// When the player takes it in hand: the equip sound.
when('twig-sword', 'equip', function (e) {
  Events.run('PlaySound', { sound: 'equip' }, this);
});

// When it is swung: the swish.
when('twig-sword', 'swing', function (e) {
  Events.run('PlaySound', { sound: 'swing' }, this);
});

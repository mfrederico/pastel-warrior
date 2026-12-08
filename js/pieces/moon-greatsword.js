// The Moon Greatsword: a huge pale-lilac blade with moonstone set in the steel, held in both hands. The hardest hit and the longest
// reach, and the slowest swing: every blow shakes the ground. Forged by the smith (its recipe is in CFG.FORGE).

// title is its name; slot is where it is worn; price is its worth (the smith pays a share when it is sold); damage is how hard a swing
// hits; reach is how far the swing goes (world units); arc is how wide it sweeps (degrees); swing_time is how long a swing takes
// (seconds); shake is how hard a swing shakes the screen; fame is what forging it adds to the player's fame; length, width, blade and
// guard are how it looks in the hand (glow, 0 to 1, how much it shines); color is its parcel on the ground and its square in the bag.
define('moon-greatsword', { title: 'Moon Greatsword', slot: 'weapon', price: 90, damage: 6, reach: 104, arc: 150, swing_time: 0.5, shake: 3, fame: 5, length: 66, width: 11, blade: '#dccbf5', guard: '#a8d8f4', glow: 0.35, color: '#dccbf5' });

// When it is swung: the swish, and the ground shakes under its weight.
when('moon-greatsword', 'swing', function (e) {
  Events.run('PlaySound', { sound: 'swing' }, this);
  Events.run('Shake', { amount: this.shake }, this);
});

// When the smith has just forged it: the ring of the anvil, and fame for the player.
when('moon-greatsword', 'forged', function (e) {
  Events.run('PlaySound', { sound: 'forge' }, this);
  Events.run('GiveFame', { amount: this.fame }, this);
});

// The sheathed Oldguard Blade: the Oldguard Blade home in its own old scabbard, as the watch carried it. The best sword there is: the
// hardest hit, a long reach, a quick swing for its size, and its pale steel shines. One of the three things the Palace asks for.

// title is its name; slot is where it is worn; price is its worth; damage is how hard a swing hits; reach is how far the swing goes;
// arc is how wide it sweeps (degrees); swing_time is how long a swing takes (seconds); shake is how hard a swing shakes the screen;
// fame is what making it whole adds to the player's fame; length, width, blade and guard are how it looks in the hand (glow, 0 to 1,
// how much it shines); color is its parcel on the ground and its square in the bag; made_line is what the player is told as it is made
// whole, banner what shows big (banner_size its letters).
define('sheathed-oldguard-blade', { title: 'Sheathed Oldguard Blade', slot: 'weapon', price: 150, damage: 8, reach: 104, arc: 150, swing_time: 0.36, shake: 2, fame: 25,
  length: 62, width: 9, blade: '#f2f6ff', guard: '#e9c46a', glow: 0.55, color: '#f2f6ff', banner: 'The Oldguard Blade, whole again!', banner_size: 40,
  made_line: 'The old sword slides into the odd scabbard as if it had never left. The Oldguard Blade, whole again.' });

// When the blade and its scabbard become one: the line, a banner, the fame of it, and a bright ring.
when('sheathed-oldguard-blade', 'made', function (e) {
  Events.run('Tell', { text: this.made_line }, this);
  Events.run('Banner', { text: this.banner, size: this.banner_size }, this);
  Events.run('GiveFame', { amount: this.fame }, this);
  Events.run('PlaySound', { sound: 'forge' }, this);
});

// When it is swung: the swish, and the ground trembles a little.
when('sheathed-oldguard-blade', 'swing', function (e) {
  Events.run('PlaySound', { sound: 'swing' }, this);
  Events.run('Shake', { amount: this.shake }, this);
});

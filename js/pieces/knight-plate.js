// Knight Plate: lavender-steel plate armour from Highcrest's armoury. Takes the most off each hit of any armour, but it is heavy.

// title is its name; slot is where it is worn; price is what the armourer asks (the smith pays a share); armour is the share of each
// hit it takes off (0 to 1); speed_bonus is how much faster (here slower) the player walks; weight is how heavy it is (each point of
// strength lifts one, and with all of it lifted it no longer slows); color is how it looks.
define('knight-plate', { title: 'Knight Plate', slot: 'armour', price: 70, armour: 0.6, speed_bonus: -30, weight: 4, color: '#c9cfe0' });

// When it is put on: the wearer stands a little taller.
when('knight-plate', 'equip', function (e) {
  Events.run('Say', { text: 'Heavy... but nothing gets through.' }, Events.find('player', {}, this)[0]);
});

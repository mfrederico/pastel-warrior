// Shell Mail: armour of baby-blue river shells, found in the forest (later in caves and boss drops). Heavier, and it takes more off each hit.

// title is its name; slot is where it is worn; price is its worth (the smith pays a share); armour is the share of each hit it takes off (0 to 1); speed_bonus is how much faster (here slower) the player walks; weight is how heavy it is (each point of strength lifts one, and with all of it lifted it no longer slows); color is how it looks.
define('shell-mail', { title: 'Shell Mail', slot: 'armour', price: 30, armour: 0.45, speed_bonus: -20, weight: 2, color: '#bfe3ff' });

// When it is put on: it clinks.
when('shell-mail', 'equip', function (e) {
  Events.run('PlaySound', { sound: 'hit' }, this);
});

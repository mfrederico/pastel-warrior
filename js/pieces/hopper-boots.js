// Hopper Boots: springy lilac boots sold by the smith. The wearer walks faster.

// title is its name; slot is where it is worn; price is what the smith asks; speed_bonus is how much faster the player walks (world units a second); color is how it looks.
define('hopper-boots', { title: 'Hopper Boots', slot: 'boots', price: 15, speed_bonus: 60, color: '#c9b6ff' });

// When they are put on: a little hop of joy.
when('hopper-boots', 'equip', function (e) {
  Events.run('Say', { text: 'Boing!' }, Events.find('player', {}, this)[0]);
});

// The Quilted Vest: soft pink padding sold by the smith. The first armour: it takes a little off every hit.

// title is its name; slot is where it is worn; price is what the smith asks; armour is the share of each hit it takes off (0 to 1); weight is how heavy it is (light: it never slows); color is how it looks.
define('quilted-vest', { title: 'Quilted Vest', slot: 'armour', price: 12, armour: 0.25, weight: 0, color: '#ffd7e4' });

// When it is put on: the beggar feels braver.
when('quilted-vest', 'equip', function (e) {
  Events.run('Say', { text: 'Warm and padded!' }, Events.find('player', {}, this)[0]);
});

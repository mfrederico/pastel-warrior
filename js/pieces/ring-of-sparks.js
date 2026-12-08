// The Ring of Sparks: a butter-yellow ring that crackles. Worn, it turns the sling's pebbles into magic bolts.

// title is its name; slot is where it is worn; price is its worth; shot is what the sling throws while it is worn; color is how it looks.
define('ring-of-sparks', { title: 'Ring of Sparks', slot: 'ring', price: 40, shot: 'bolt', color: '#ffe58a' });

// When it is put on: sparks fly and the wearer says so.
when('ring-of-sparks', 'equip', function (e) {
  Events.run('Say', { text: 'My fingers tingle...' }, Events.find('player', {}, this)[0]);
});

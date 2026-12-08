// The scholar's family ring: a thin band of old gold set with an ink-dark sapphire, handed down in a house of readers. Worn, it
// sharpens the mind: it raises intelligence (more critical hits, and harder ones; js/attrs.js) as long as it is worn.

// title is its name; slot is where it is worn; price is its worth; intelligence is how many points it adds while worn; color is how
// it looks; got_line is what the player says on putting it on.
define('family-ring', { title: 'Scholar\'s family ring', slot: 'ring', price: 80, intelligence: 2, color: '#6f7fe0', got_line: 'My thoughts feel... clearer.' });

// When it is put on: the wearer feels their mind sharpen.
when('family-ring', 'equip', function (e) {
  Events.run('Say', { text: this.got_line }, Events.find('player', {}, this)[0]);
});

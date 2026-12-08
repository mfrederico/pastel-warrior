// The key to the city: a heavy brass key on a pink ribbon, stamped with Highcrest's tower. The baker hands it over once the Bridge Ogre is
// dead. It is a key item: it takes no bag slot (the quest log lists it under KEYS) and cannot be sold or dropped; the City's guards ask for it.

// title is its name; slot 'key' means it is kept with the key items, not in the bag; price 0 means it cannot be sold; shape and color are
// how it looks; note is the line about it; got_line is what the player is told on getting it.
define('city-key', { title: 'Key to the city', slot: 'key', price: 0, stack: 1, shape: 'key', color: '#e9c46a', note: 'a key item: the guards of Highcrest let its bearer in', got_line: 'You got the key to the city! Highcrest lies beyond the bridge.' });

// When the player gets it: a line in the message log and a bright little chime.
when('city-key', 'got', function (e) {
  Events.run('Tell', { text: this.got_line }, this);
  Events.run('PlaySound', { sound: 'quest' }, this);
});

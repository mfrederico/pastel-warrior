// The catacomb's entrance: a small stone crypt at the east end of the Graveyard's gravel lane, two pillars either side of a dark doorway
// where steps lead down, its old iron grate rusted half open. E at the doorway takes the player down into the catacomb, where the
// Skeleton King waits in his hall (js/catacomb.js).

// radius is how near its doorway E reaches it; prompt is the tag over it; line is what the player hears going down.
define('catacomb', { radius: 40, prompt: 'Go down', line: 'The grate scrapes aside. Cold air rises from the dark, and bones rattle somewhere below.' });

// When the player uses it: the grate scrapes, and down the steps they go.
when('catacomb', 'use', function (e) {
  Events.run('Tell', { text: this.line }, this);
  Events.run('PlaySound', { sound: 'door' }, this);
  Events.run('TakeWay', {}, this);
});

// The catacomb's entrance: a small stone crypt at the east end of the Graveyard's gravel lane, two pillars either side of a dark doorway
// where steps lead down, barred by an old iron grate. The Skeleton King's catacomb lies below (its way in comes with the catacomb itself).

// radius is how near its doorway E reaches it; prompt is the tag over it; line is what the player sees through the grate.
define('catacomb', { radius: 40, prompt: 'Look', line: 'Stone steps lead down into the dark. An old iron grate bars the way, rusted fast. Bones rattle somewhere below.' });

// When the player looks at it: what lies past the grate, and the grate's clank as they try it.
when('catacomb', 'use', function (e) {
  Events.run('Say', { text: this.line }, this);
  Events.run('PlaySound', { sound: 'clank' }, this);
});

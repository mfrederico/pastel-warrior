// What comes up on the line at the Seaside's pier and goes in the bag (the fish and the junk): landing one is the same for all of
// them, so it lives here; how hard each pulls on the line, what it is worth and how it sounds landing are in each catch's piece.
// The smith buys them all in town (its price: the smith pays a share). The pouch of gold is a catch too, with its own piece.

// When it is reeled all the way in: into the bag (or onto the pier at the player's feet when the bag is full), a line saying what it
// is, and its sound (a fish's splashy catch, junk's clunk).
when('group:catch', 'caught', function (e) {
  if (Events.know('player.room', this) === 'no') { Events.run('Drop', { item: this.key, count: 1 }, this); Events.run('Tell', { text: 'Bag full: the ' + this.title + ' flops onto the pier' }, this); }
  else { Events.run('GiveItem', { item: this.key }, this); Events.run('Tell', { text: this.caught_line }, this); }
  Events.run('PlaySound', { sound: this.catch_sound }, this);
});

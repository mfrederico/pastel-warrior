// A rusty can: junk off the bottom near the pier. It hardly fights; the smith takes it for scrap.

// title is its name; slot 'bag' means it is carried; price is its worth (the smith pays a share); stack is how many share a bag slot;
// pull is how hard it drags while it surges; surge how many seconds a surge lasts; caught_line is what the player is told on landing it,
// catch_sound its sound; shape and color are how it looks; note the bag's line about it.
define('rusty-can', { title: 'Rusty Can', slot: 'bag', price: 2, stack: 3, pull: 0.15, surge: 0.4, caught_line: 'A rusty can. Junk, but the smith takes scrap.', catch_sound: 'junk', shape: 'can', color: '#c98f6b', note: 'junk: the smith takes it for scrap' });

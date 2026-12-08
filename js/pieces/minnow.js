// A minnow: a little silver-blue fish of the shallows, the commonest catch off the pier. The smith pays a little for it.

// title is its name; slot 'bag' means it is carried; price is its worth (the smith pays a share); stack is how many share a bag slot;
// pull is how hard it tugs while it surges (tension a second, if the reel is held through it); surge how many seconds a surge lasts;
// caught_line is what the player is told on landing it, catch_sound its sound; shape and color are how it looks; note the bag's line about it.
define('minnow', { title: 'Minnow', slot: 'bag', price: 3, stack: 5, pull: 0.45, surge: 0.5, caught_line: 'A minnow! Small, but the smith will buy it.', catch_sound: 'catch', shape: 'fish', color: '#bfe3f7', note: 'a fish: the smith buys it' });

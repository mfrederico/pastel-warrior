// The sealed scroll: a roll of old yellowed vellum under a black wax seal, from among the Skeleton King's bones. It is written in an
// ancient tongue no one in Puddlebrook reads; a scholar of Highcrest might (T33).

// title is its name; slot 'bag' means it is carried, not worn; price 0 means it cannot be sold; stack is how many share one bag slot;
// shape and color are how it looks (seal its wax); note is the line the bag shows about it; got_line what the player is told on finding it.
define('sealed-scroll', { title: 'Sealed scroll', slot: 'bag', price: 0, stack: 1, shape: 'scroll', color: '#f3e6c8', seal: '#5b4a73',
  note: 'a quest item: an ancient scroll under a black seal, in a tongue no one here reads', got_line: 'An old scroll under a black seal, in a tongue you cannot read. A scholar of Highcrest might.' });

// When it goes into the bag: a line saying what it is.
when('sealed-scroll', 'stowed', function (e) {
  Events.run('Tell', { text: this.got_line }, this);
});

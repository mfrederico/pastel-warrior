// The odd scabbard: a long, narrow sheath of dark leather over old wood, its brass chape worn smooth, dug out of the Desert's lakebed. It is
// shaped for no blade sold today; it fits an old sword (the Oldguard Blade, lost in the Sunken Marsh). The armourer of Highcrest knows it.

// title is its name; slot 'bag' means it is carried, not worn; price 0 means it cannot be sold; stack is how many share one bag slot;
// shape and color are how it looks (trim its brass); note is the line the bag shows about it; got_line what the player is told on finding it;
// blade is the sword it fits, whole what the two become together.
define('odd-scabbard', { title: 'Odd scabbard', slot: 'bag', price: 0, stack: 1, shape: 'scabbard', color: '#8a6f9e', trim: '#e9c46a',
  note: 'a quest item: an old, oddly shaped scabbard; it would fit an old sword', got_line: 'An odd old scabbard... it was made for an old sword. The armourer may know which.',
  blade: 'oldguard-blade', whole: 'sheathed-oldguard-blade' });

// When it goes into the bag: a line saying what it is.
when('odd-scabbard', 'stowed', function (e) {
  Events.run('Tell', { text: this.got_line }, this);
});

// When it goes into the bag with its sword already carried (the Oldguard Blade, from the Marsh's drowned shrine): the two become one.
when('odd-scabbard', 'stowed', function (e) {
  Events.run('Combine', { with: this.blade, into: this.whole }, this);
});

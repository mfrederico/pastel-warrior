// The Ring of the Dead King: a heavy ring of pale violet bone set with a cold blue stone, taken from the Skeleton King. Worn, it drinks a
// little of the life of each foe its wearer slays and gives it to them.

// title is its name; slot is where it is worn; price is its worth; heal is how much health each kill gives back; armour is the share of
// each hit it takes off (added to the armour worn); color is how it looks; got_line is what the player says on putting it on.
define('ring-of-the-dead-king', { title: 'Ring of the Dead King', slot: 'ring', price: 90, heal: 2, armour: 0.05, color: '#b9a6ff', got_line: 'Cold... and hungry.' });

// When it is put on: the wearer feels its chill.
when('ring-of-the-dead-king', 'equip', function (e) {
  Events.run('Say', { text: this.got_line }, Events.find('player', {}, this)[0]);
});

// Each time its wearer slays a foe: a little of that life is theirs.
when('ring-of-the-dead-king', 'slay', function (e) {
  Events.run('Heal', { amount: this.heal }, this);
  Events.run('PlaySound', { sound: 'drain' }, this);
});

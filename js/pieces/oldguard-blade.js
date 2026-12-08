// The Oldguard Blade: the old sword of the northern watch, long and straight, its steel still bright under the marsh's green, drawn from
// the drowned shrine's altar. A fine sword bare; with its own scabbard (the odd scabbard from the Desert's lakebed) it becomes the
// sheathed Oldguard Blade, the best sword there is.

// title is its name; slot is where it is worn; price is its worth; damage is how hard a swing hits; reach is how far the swing goes;
// arc is how wide it sweeps (degrees); swing_time is how long a swing takes (seconds); length, width, blade and guard are how it looks in
// the hand (glow, 0 to 1, how much it shines); color is its parcel on the ground and its square in the bag; scabbard is the item it
// becomes whole with, whole the item they become together; note is the line the bag shows about it.
define('oldguard-blade', { title: 'Oldguard Blade', slot: 'weapon', price: 70, damage: 5, reach: 92, arc: 135, swing_time: 0.38, length: 56, width: 8, blade: '#e8eef5',
  guard: '#c9a96a', glow: 0.2, color: '#e8eef5', scabbard: 'odd-scabbard', whole: 'sheathed-oldguard-blade', note: 'an old sword with no scabbard; one somewhere would fit it' });

// When it goes into the bag or the hand: with its scabbard there too, the two become the sheathed blade.
when('oldguard-blade', 'stowed', function (e) {
  Events.run('Combine', { with: this.scabbard, into: this.whole }, this);
});

// When it is swung: the swish.
when('oldguard-blade', 'swing', function (e) {
  Events.run('PlaySound', { sound: 'swing' }, this);
});

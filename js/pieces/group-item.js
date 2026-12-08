// Gear and other items that go in the bag (swords, armour, rings, boots): what happens when one is picked up or put away is the
// same for all of them, so it lives here; each item's own stats are in its piece.

// radius is how big an item is lying on the ground (how near the player must walk to pick it up).
define('group:item', { radius: 10 });

// When the player picks it up (a click on it, or E beside it): it goes into the bag (or is worn at once, when its slot is empty). With no room it stays put.
when('group:item', 'pickup', function (e) {
  Events.run('TakeUp', {}, this);
});

// When it has gone into the bag: the pickup sound (worn at once, it plays its own equip sound instead).
when('group:item', 'stowed', function (e) {
  if (e.where === 'bag') Events.run('PlaySound', { sound: 'pickup' }, this);
});

// When it is dropped on the ground from the bag: a soft thud.
when('group:item', 'dropped', function (e) {
  Events.run('PlaySound', { sound: 'drop' }, this);
});

// When it is worn: the equip sound.
when('group:item', 'equip', function (e) {
  Events.run('PlaySound', { sound: 'equip' }, this);
});

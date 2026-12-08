// The stair up out of the catacomb: worn stone steps rising at the back of its entrance hall, a pale shaft of daylight falling down them
// from the crypt above. Walking into it climbs back up to the Graveyard, before the crypt's doorway.

// radius is how near its foot the player must walk; color is the daylight on it.
define('catacomb-stair', { radius: 34, color: '#f1ecff' });

// When the player walks into it: up the steps.
when('catacomb-stair', 'touch', function (e) {
  Events.run('TakeWay', {}, this);
  Events.run('PlaySound', { sound: 'door' }, this);
});

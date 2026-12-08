// The throne hall's doors: a tall pair of gilded doors standing open in the middle of the hall's south wall, daylight from the City
// on the floor before them. Walking into them goes back out, before the Palace.

// radius is how near the player must walk; color is the daylight on the floor.
define('palace-exit', { radius: 34, color: '#fff4d6' });

// When the player walks into them: out into the City.
when('palace-exit', 'touch', function (e) {
  Events.run('TakeWay', {}, this);
  Events.run('PlaySound', { sound: 'door' }, this);
});

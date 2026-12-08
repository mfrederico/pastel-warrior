// The way out of the cave: a shaft of daylight falling at the back of the entrance chamber. Walking into it leads back to the forest.

// radius is how near its middle the player must walk; color is its light.
define('cave-exit', { radius: 30, color: '#fff3c4' });

// When the player walks into the daylight: out they go, in front of the cave mouth.
when('cave-exit', 'touch', function (e) {
  Events.run('LeaveCave', {}, this);
  Events.run('PlaySound', { sound: 'door' }, this);
});

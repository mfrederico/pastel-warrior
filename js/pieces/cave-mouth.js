// The cave mouth: a heap of pale rocks round a dark doorway out in the forest, facing town. Walking up to it goes into the cave.

// line is what the beggar says going in.
define('cave-mouth', { line: 'It is dark in here...' });

// When the player walks up to it: in they go, into the cave's entrance chamber.
when('cave-mouth', 'touch', function (e) {
  Events.run('EnterCave', {}, this);
  Events.run('PlaySound', { sound: 'door' }, this);
});

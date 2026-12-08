// A signpost: a post with a board pointing the way, at the end of a path. In the forest one stands at the map's edge on the town's side
// away from the bridge, pointing to the Seaside, and one across the river at the end of the path past the bridge, pointing to the City;
// at the Seaside one stands at its land edge, and at the City one on the road south of its south gate, pointing back. Walking into
// it takes the player there (the engine knows where each one leads: its `to`).

// The Desert's signpost stands on the road out of the City's west gate, the Graveyard's on the road out of its east gate, the Marsh's
// where the road out of its north gate forks north-west and the Frostpine Pass's where it forks north-east: while that gate is shut it
// turns the player away.
// radius is how near its post the player must walk; shut_line is what the player is told at a signpost whose gate is shut (the west
// gate's, the guard captain's), shut_east at the east gate's (the gravedigger's), shut_north at the north gate's (the Marsh's road and
// the Pass's: the cartographer's or the herbalist's); held_line at the North Gate's (straight up the north road) until the Emperor sets
// his challenge.
define('signpost', { radius: 40, shut_line: 'The road is closed while the gate behind you is barred. Ask the guard captain.', shut_east: 'The road is closed while the east gate is barred. The gravedigger keeps its key.',
  shut_north: 'The road is closed while the north gate is barred. The cartographer or the herbalist can have it opened.',
  held_line: 'Soldiers hold the road north: "None goes out to the North Gate but the Emperor\'s champion. Kneel to him first."' });

// When the player walks into it: a road whose gate is shut turns them back; otherwise off they go to where it points, with a gust of sea air (or of leaves).
when('signpost', 'touch', function (e) {
  if (Events.know('self.way', this) === 'held') { Events.run('Tell', { text: this.held_line }, this); Events.run('PlaySound', { sound: 'clank' }, this); return; }
  if (Events.know('self.way', this) === 'shut') { const gate = Events.know('self.gate', this); Events.run('Tell', { text: gate === 'east' ? this.shut_east : gate === 'north' ? this.shut_north : this.shut_line }, this); Events.run('PlaySound', { sound: 'clank' }, this); return; }
  Events.run('TakeWay', {}, this);
  Events.run('PlaySound', { sound: 'travel' }, this);
});

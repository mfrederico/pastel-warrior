// A signpost: a post with a board pointing the way, at the end of a path. In the forest one stands at the map's edge on the town's side
// away from the bridge, pointing to the Seaside, and one across the river at the end of the path past the bridge, pointing to the City;
// at the Seaside one stands at its land edge, and at the City one on the road south of its south gate, pointing back. Walking into
// it takes the player there (the engine knows where each one leads: its `to`).

// The Desert's signpost stands on the road out of the City's west gate: while that gate is shut it turns the player away.
// radius is how near its post the player must walk; shut_line is what the player is told at a signpost whose gate is shut.
define('signpost', { radius: 40, shut_line: 'The road is closed while the gate behind you is barred. Ask the guard captain.' });

// When the player walks into it: a road whose gate is shut turns them back; otherwise off they go to where it points, with a gust of sea air (or of leaves).
when('signpost', 'touch', function (e) {
  if (Events.know('self.way', this) === 'shut') { Events.run('Tell', { text: this.shut_line }, this); Events.run('PlaySound', { sound: 'clank' }, this); return; }
  Events.run('TakeWay', {}, this);
  Events.run('PlaySound', { sound: 'travel' }, this);
});

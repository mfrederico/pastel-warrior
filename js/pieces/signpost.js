// A signpost: a post with a board pointing the way, at the end of a path. In the forest one stands at the map's edge on the town's side
// away from the bridge, pointing to the Seaside, and one across the river at the end of the path past the bridge, pointing to the City;
// at the Seaside one stands at its land edge, and at the City one on the road south of its south gate, pointing back. Walking into
// it takes the player there (the engine knows where each one leads: its `to`).

// radius is how near its post the player must walk.
define('signpost', { radius: 40 });

// When the player walks into it: off they go to where it points, with a gust of sea air (or of leaves).
when('signpost', 'touch', function (e) {
  Events.run('TakeWay', {}, this);
  Events.run('PlaySound', { sound: 'travel' }, this);
});

// A cairn: a heap of pale stones with a pole and a little flag, at the far end of an outer area (the Seaside's at the end of its beach
// away from the pier). Walking up to it charts that area for the cartographer's map (cartographer.js), once a run; the engine keeps
// which are charted (World.charted, saved).

// radius is how near it a click picks it; flag is its flag's colour; line is what the player is told reaching it (the area's name
// after it).
define('cairn', { radius: 18, flag: '#ff9fb8', line: 'Charted the far end:' });

// When the player reaches it: they are told which far end it is and how many are charted, with a little chime.
when('cairn', 'reach', function (e) {
  Events.run('Tell', { text: this.line + ' ' + e.place + ' (' + e.charted + ' charted)' }, this);
  Events.run('PlaySound', { sound: 'chart' }, this);
});

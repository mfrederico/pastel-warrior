// A passer-by: a townsperson strolling round Puddlebrook's square. They chat when the player speaks to them (E, or a click on them).

// speed is how fast they stroll; rest is how long they stand about between strolls (seconds); radius is how wide they are; lines are what they might say.
define('passerby', { speed: 45, rest: 2.5, radius: 14, lines: ['Lovely day in Puddlebrook!', 'Mind the river, dear.', 'The smith sells swords, you know.', 'Something big lives under that bridge...', 'Off with you, I have errands.'] });

// When the player speaks to them: they say one of their lines.
when('passerby', 'use', function (e) {
  Events.run('Say', { text: this.lines[Math.floor(Math.random() * this.lines.length)] }, this);
  Events.run('PlaySound', { sound: 'talk' }, this);
});

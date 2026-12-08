// A passer-by: a townsperson strolling round Puddlebrook's square. Speak to them (E, or a click on them) and the beggar asks for a coin.

// speed is how fast they stroll; rest is how long they stand about between strolls (seconds); radius is how wide they are;
// beg_chance is the chance a beg gets coins; beg_cooldown is how long (seconds) before asking again is not pestering; coins is how many a beg gets;
// thanks, refuse and shoo are what they say when they give, say no, or are asked too soon; prompt is the tag over them.
define('passerby', { speed: 45, rest: 2.5, radius: 14, beg_chance: 0.55, beg_cooldown: 5, coins: 1, thanks: 'Here, a copper for you.', refuse: 'Not today, dear.', shoo: 'Shoo! I just gave!', prompt: 'Beg' });

// When the player speaks to them: the beggar asks for a coin.
when('passerby', 'use', function (e) {
  Events.fire('beg', { by: 'player' }, this);
});

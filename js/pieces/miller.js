// The miller: stands at the mill house door, dusted with flour, worried about the thing under the bridge. Grumpy but fair.
// (Later the miller gives the ogre quest.)

// radius is how wide they are; tunic, legs and hat dress them; beg_chance, beg_cooldown and coins are how a beg goes;
// thanks, refuse and shoo are what they say; prompt is the tag over them.
define('miller', { radius: 14, tunic: '#f3ead8', legs: '#a9c3e6', hat: '#e8dcc4', beg_chance: 0.45, beg_cooldown: 7, coins: 2, thanks: 'Two coppers. Now leave me be.', refuse: 'Flour costs money, you know.', shoo: 'I said leave me be!', prompt: 'Beg' });

// When the player speaks to them: the beggar asks for a coin.
when('miller', 'use', function (e) {
  Events.fire('beg', { by: 'player' }, this);
});

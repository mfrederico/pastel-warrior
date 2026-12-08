// The baker: stands at the bakery door on Puddlebrook's square in a tall white hat. Kind-hearted, so a beg often gets a coin.
// (Later the baker gives the gel quest.)

// radius is how wide they are; tunic, legs, hat and hat_height dress them; beg_chance, beg_cooldown and coins are how a beg goes;
// thanks, refuse and shoo are what they say; prompt is the tag over them.
define('baker', { radius: 14, tunic: '#fff6ee', legs: '#f4b8a8', hat: '#ffffff', hat_height: 12, apron: '#ffd7e4', beg_chance: 0.7, beg_cooldown: 6, coins: 1, thanks: 'Take a coin, and buy some bread!', refuse: 'My hands are full of dough.', shoo: 'Again? Off with you!', prompt: 'Beg' });

// When the player speaks to them: the beggar asks for a coin.
when('baker', 'use', function (e) {
  Events.fire('beg', { by: 'player' }, this);
});

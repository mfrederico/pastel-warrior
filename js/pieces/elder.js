// The elder: Puddlebrook's oldest, white-bearded, in lilac robes at the hall door. Gives rarely, but gives well.
// (Later the elder gives the golem quest that wins the run.)

// radius is how wide they are; tunic, legs, hat and beard dress them; beg_chance, beg_cooldown and coins are how a beg goes;
// thanks, refuse and shoo are what they say; prompt is the tag over them.
define('elder', { radius: 14, tunic: '#dccbf5', legs: '#c2b0e8', hat: '#f4f0fa', beard: true, beg_chance: 0.35, beg_cooldown: 9, coins: 3, thanks: 'Every hero starts somewhere. Here.', refuse: 'Patience, child.', shoo: 'Patience, I said!', prompt: 'Beg' });

// When the player speaks to them: the beggar asks for a coin.
when('elder', 'use', function (e) {
  Events.fire('beg', { by: 'player' }, this);
});

// A pouch of gold: a sunken purse that now and then comes up on the line from mid or far water. Landed, its gold is the player's.

// pull is how hard it drags while it surges (tension a second, if the reel is held through it); surge how many seconds a surge lasts;
// gold_min and gold_max are the least and most gold inside; color is how it looks.
define('gold-pouch', { pull: 0.5, surge: 0.6, gold_min: 4, gold_max: 12, color: '#e9c46a' });

// When it is reeled all the way in: its gold goes to the player, with a line and the coin sound.
when('gold-pouch', 'caught', function (e) {
  const gold = this.gold_min + Math.floor(Math.random() * (this.gold_max - this.gold_min + 1));
  Events.run('GiveGold', { amount: gold }, this);
  Events.run('Tell', { text: 'A sunken pouch: ' + gold + ' gold!' }, this);
  Events.run('PlaySound', { sound: 'coin' }, this);
});

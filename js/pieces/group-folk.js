// The townsfolk who can be begged from (passers-by, the baker, the miller, the elder): what a beg does is the same for all of
// them, so it lives here; each one's own numbers (beg_chance, beg_cooldown, coins) and words (thanks, refuse, shoo) are in their piece.

// fame_loss is the fame a failed beg costs (a shoo or a polite no): a town remembers a pest. Fame can go below zero.
define('group:folk', { fame_loss: 1 });

// When the player begs: too soon after the last time and they shoo the beggar away (and the wait starts again); otherwise
// a throw of beg_chance, plus what the player's charisma adds (enough makes it certain), decides between coins dropped at their feet and a polite no. A shoo or a no costs fame_loss fame.
when('group:folk', 'beg', function (e) {
  const now = Events.know('game.time', this);
  const soon = this.begged_at !== undefined && now - this.begged_at < this.beg_cooldown;
  this.begged_at = now;
  if (soon) { Events.run('Say', { text: this.shoo }, this); Events.run('PlaySound', { sound: 'shoo' }, this); Events.run('GiveFame', { amount: -this.fame_loss }, this); return; }
  if (Math.random() < this.beg_chance + Events.know('player.beg_bonus', this)) { Events.run('Drop', { item: 'coin', count: this.coins }, this); Events.run('Say', { text: this.thanks }, this); Events.run('PlaySound', { sound: 'beg' }, this); return; }
  Events.run('Say', { text: this.refuse }, this);
  Events.run('PlaySound', { sound: 'talk' }, this);
  Events.run('GiveFame', { amount: -this.fame_loss }, this);
});

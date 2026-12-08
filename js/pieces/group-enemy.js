// The enemies (slime, thornwolf, goblin archer, the ogre, the cave's bats, the golem and its shards): what a hit and a death do is the same for all of them, so it lives here;
// each one's own numbers (max_hp, knock, fame) and drops are in its piece.

// When it appears: full health.
when('group:enemy', 'spawn', function (e) {
  this.hp = this.max_hp;
});

// When it is hit (a pebble, a bolt, the sword): a foe with a shield raised (a northern soldier, the Warlord, winding up a bash) blocks
// it; a foe with dodge may flit away from a sword's swing (the bat); otherwise it loses that much health, is knocked back, and at 0 it dies.
when('group:enemy', 'hit', function (e) {
  if (this.hp <= 0) return;
  if (this.shield && Events.know('self.braced', this) === 'yes') { Events.run('Say', { text: this.block_line }, this); Events.run('PlaySound', { sound: 'block' }, this); return; }
  if (e.source === 'sword' && Math.random() < (this.dodge || 0)) { Events.run('Say', { text: 'Missed!' }, this); Events.run('PlaySound', { sound: 'whiff' }, this); return; }
  this.hp -= e.amount || 1;
  Events.run('Knock', { force: this.knock }, this);
  Events.run('PlaySound', { sound: 'hit' }, this);
  if (this.hp <= 0) Events.fire('die', { by: e.source }, this);
});

// When it dies: a puff of its colour, the player earns its fame and its experience (less for each one of its kind killed before), and it is gone.
when('group:enemy', 'die', function (e) {
  Events.run('Burst', { count: 10 }, this);
  Events.run('GiveFame', { amount: this.fame }, this);
  Events.run('GiveXp', { amount: this.xp }, this);
  Events.run('PlaySound', { sound: 'kill' }, this);
  Events.run('Vanish', {}, this);
});

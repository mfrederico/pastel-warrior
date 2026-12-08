// The townsfolk who give quests (the baker, the miller): how talking to them goes is the same for all of them, so it lives here;
// each one's quest (what it wants, what it pays) and words are in their piece, and the reward is their own quest-done listener.

// When the player speaks to them: a gift that is ready (gift_item once gift_after is slain: the baker's key to the city) is handed
// over first, with its line; then a quest to give ("!") is given; a quest whose things are in the bag ("?") is handed in (the
// things leave the bag, if it wanted things, and the quest is done); a giver whose shop opens with the quest done (opens_shop) opens it; a giver with words
// for a quest under way (quest_wait) or done (done_line) says them (the City's givers, who are not begged from); otherwise the beggar
// asks for a coin.
when('group:quest', 'use', function (e) {
  if (Events.know('self.gift', this) === 'ready') { Events.run('GiveKey', { item: this.gift_item }, this); Events.run('Say', { text: this.gift_line }, this); Events.run('PlaySound', { sound: 'talk' }, this); return; }
  const stage = Events.know('self.quest', this);
  if (stage === 'offer') { Events.run('StartQuest', {}, this); Events.run('Say', { text: this.quest_ask }, this); Events.run('PlaySound', { sound: 'quest' }, this); return; }
  if (stage === 'ready') { if (this.quest_item) Events.run('TakeItems', { item: this.quest_item, count: this.quest_count }, this); Events.run('FinishQuest', {}, this); return; } /* a quest of foes or places takes nothing */
  if (stage === 'done' && this.opens_shop === 'yes') { Events.run('OpenShop', {}, this); Events.run('PlaySound', { sound: 'talk' }, this); return; }
  if (stage === 'active' && this.quest_wait) { Events.run('Say', { text: this.quest_wait }, this); Events.run('PlaySound', { sound: 'talk' }, this); return; }
  if (stage === 'done' && this.done_line) { Events.run('Say', { text: this.done_line }, this); Events.run('PlaySound', { sound: 'talk' }, this); return; }
  Events.fire('beg', { by: 'player' }, this);
});

// When a quest is taken: a giver whose quest leads out of the City through a shut gate (opens_gate: the guard captain's west, the
// gravedigger's east, the cartographer's north) has it opened.
when('group:quest', 'quest-start', function (e) {
  if (this.opens_gate) Events.run('OpenGate', { side: this.opens_gate }, this);
});

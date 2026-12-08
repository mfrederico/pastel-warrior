// The townsfolk who give quests (the baker, the miller): how talking to them goes is the same for all of them, so it lives here;
// each one's quest (what it wants, what it pays) and words are in their piece, and the reward is their own quest-done listener.

// When the player speaks to them: a quest to give ("!") is given; a quest whose things are in the bag ("?") is handed in (the
// things leave the bag and the quest is done); otherwise the beggar asks for a coin.
when('group:quest', 'use', function (e) {
  const stage = Events.know('self.quest', this);
  if (stage === 'offer') { Events.run('StartQuest', {}, this); Events.run('Say', { text: this.quest_ask }, this); Events.run('PlaySound', { sound: 'quest' }, this); return; }
  if (stage === 'ready') { Events.run('TakeItems', { item: this.quest_item, count: this.quest_count }, this); Events.run('FinishQuest', {}, this); return; }
  Events.fire('beg', { by: 'player' }, this);
});

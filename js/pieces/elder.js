// The elder: Puddlebrook's oldest, white-bearded, in lilac robes at the hall door. Gives rarely, but gives well.
// The elder's quest, the last: bring the Geode Golem's heart from the cave. Offered once the miller's quest is done (group-quest.js);
// handing it in pays fame (the victory is beating the Warlord of the North, js/pieces/warlord.js).

// radius is how wide they are; tunic, legs, hat and beard dress them; beg_chance, beg_cooldown and coins are how a beg goes;
// thanks, refuse and shoo are what they say to a beg; prompt is the tag over them.
// quest_item and quest_count are what the quest wants brought; needs_quest is the quest that must be done before this one is offered;
// reward_fame is what handing it in pays; quest_title is its line in the HUD; quest_ask and quest_thanks are what they say giving it and
// taking it; prompt_quest and prompt_ready are the tag then.
define('elder', { radius: 14, tunic: '#dccbf5', legs: '#c2b0e8', hat: '#f4f0fa', beard: true, beg_chance: 0.35, beg_cooldown: 9, coins: 3, thanks: 'Every hero starts somewhere. Here.', refuse: 'Patience, child.', shoo: 'Patience, I said!', prompt: 'Beg',
  quest_item: 'golem-heart', quest_count: 1, needs_quest: 'miller', reward_fame: 100, quest_title: 'The heart of the cave', quest_ask: 'A golem of crystal sleeps in the cave. Bring me its heart!', quest_thanks: 'The heart of the cave! Puddlebrook has its hero!', prompt_quest: 'Quest', prompt_ready: 'Hand in' });

// When the golem's heart is handed in: the fame, the elder's thanks and the quest's chime (the run is won at the North Gate now: warlord.js).
when('elder', 'quest-done', function (e) {
  Events.run('GiveFame', { amount: this.reward_fame }, this);
  Events.run('Say', { text: this.quest_thanks }, this);
  Events.run('PlaySound', { sound: 'quest' }, this);
});

// The gravedigger: a stooped old digger of Highcrest in a mud-brown coat and a flat cap, a spade's worth of dirt on his apron, on the
// City square's east street, toward the gate to the Graveyard. His quest: the dead walk in the Graveyard past the east gate, so lay
// 8 ghosts to rest (ghosts slain after it is taken count; talking with a "!" over him gives it; group-quest.js). Taking it opens the
// east gate; handing it in pays gold and fame.

// radius is how wide they are; tunic, legs, hat, hat_height and apron dress them; prompt is the tag over them.
// quest_foe and quest_count are the foe and how many to slay once the quest is taken; quest_want is what the quest log says it wants;
// opens_gate is the City's gate that opens when the quest is taken; reward_gold and reward_fame are what handing it in pays; quest_title
// is its line in the quest log; quest_ask and quest_thanks are what they say giving it and taking it back; quest_wait is what they say
// while it is under way, done_line once it is done; prompt_quest and prompt_ready are the tag then.
define('gravedigger', { radius: 15, tunic: '#a88f7a', legs: '#7a6a5f', hat: '#6f6a78', hat_height: 4, apron: '#c9b79a', prompt: 'Talk',
  quest_foe: 'ghost', quest_count: 8, quest_want: 'Ghosts laid to rest', opens_gate: 'east', reward_gold: 45, reward_fame: 30, quest_title: 'Rest for the restless',
  quest_ask: 'The dead will not lie still in the Graveyard. Lay 8 ghosts to rest? I will open the east gate for you.', quest_wait: 'Eight ghosts, friend. The Graveyard lies east.',
  quest_thanks: 'Eight souls at peace. I can dig in quiet again.', done_line: 'Not a moan from the Graveyard all night. Thank you.', prompt_quest: 'Quest', prompt_ready: 'Done' });

// When he hears the ghosts are laid to rest: coins hop out for the player, the fame, his thanks.
when('gravedigger', 'quest-done', function (e) {
  Events.run('Drop', { item: 'coin', count: this.reward_gold }, this);
  Events.run('GiveFame', { amount: this.reward_fame }, this);
  Events.run('Say', { text: this.quest_thanks }, this);
  Events.run('PlaySound', { sound: 'fame' }, this);
});

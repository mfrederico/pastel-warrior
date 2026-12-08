// The miller: stands at the mill house door, dusted with flour, worried about the thing under the bridge. Grumpy but fair.
// The miller's quest: kill the Bridge Ogre and bring back its tusk. Offered once the player carries a sword (group-quest.js).

// radius is how wide they are; tunic, legs and hat dress them; beg_chance, beg_cooldown and coins are how a beg goes;
// thanks, refuse and shoo are what they say to a beg; prompt is the tag over them.
// quest_item and quest_count are what the quest wants brought; needs_sword means the quest waits until the player has a sword;
// reward_gold and reward_fame are what handing it in pays; quest_title is its line in the HUD; quest_ask and quest_thanks are what
// they say giving it and taking it; prompt_quest and prompt_ready are the tag then.
// bridge_line is the news they call out when the Bridge Ogre falls and the bridge opens.
define('miller', { bridge_line: 'The miller calls: "The ogre is gone! The bridge is open!"', radius: 14, tunic: '#f3ead8', legs: '#a9c3e6', hat: '#e8dcc4', beg_chance: 0.45, beg_cooldown: 7, coins: 2, thanks: 'Two coppers. Now leave me be.', refuse: 'Flour costs money, you know.', shoo: 'I said leave me be!', prompt: 'Beg',
  quest_item: 'ogre-tusk', quest_count: 1, needs_sword: true, reward_gold: 30, reward_fame: 30, quest_title: 'The ogre under the bridge', quest_ask: 'An ogre lurks under the bridge. Bring me its tusk!', quest_thanks: 'The bridge is safe! You are a hero!', prompt_quest: 'Quest', prompt_ready: 'Hand in' });

// When the ogre's tusk is handed in: coins hop out for the player, the fame, and a grudging cheer.
when('miller', 'quest-done', function (e) {
  Events.run('Drop', { item: 'coin', count: this.reward_gold }, this);
  Events.run('GiveFame', { amount: this.reward_fame }, this);
  Events.run('Say', { text: this.quest_thanks }, this);
  Events.run('PlaySound', { sound: 'fame' }, this);
});

// When the Bridge Ogre dies and the bridge opens (bridge_line is the news): the miller calls it out, and the bridge's way creaks open.
when('miller', 'bridge-open', function (e) {
  Events.run('Tell', { text: this.bridge_line }, this);
  Events.run('Say', { text: 'The bridge is open!' }, this);
  Events.run('PlaySound', { sound: 'unseal' }, this);
});

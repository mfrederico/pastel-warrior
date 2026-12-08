// Food: things carried in the bag and eaten from the bag screen to heal (bread, honey bun, berry pie). Eating is the same for all
// of them, so it lives here; how much each heals (its heal) and what it costs are in each food's piece.

// When it is eaten (EAT on the bag screen): at full health the player is told so and keeps it; otherwise its heal comes back
// (never above max health), a munch plays and one of it is used up.
when('group:food', 'eat', function (e) {
  if (e.full) { Events.run('Tell', { text: "You're full" }, this); Events.run('PlaySound', { sound: 'full' }, this); return; }
  Events.run('Heal', { amount: this.heal }, this);
  Events.run('PlaySound', { sound: 'eat' }, this);
  Events.run('TakeItem', { slot: e.slot }, this);
});

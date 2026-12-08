// A gate of Highcrest: a gap in the City's wall under a stone arch, in the middle of each side. The south gate stands open (its spear
// guards keep it); the west, east and north gates are shut with wooden doors and a portcullis until their quests open them, and then
// the doors and bars sink away. Beyond the west gate lies the Desert, beyond the east the Graveyard, beyond the north the Frostpine Pass.

// radius is how near it a click picks it; opened is what the player is told when one opens (its side before it); west_line, east_line and north_line are what the player is told pushing at that gate while it is shut.
define('city-gate', { radius: 70, opened: 'gate swings open: the way out is clear.', west_line: 'The west gate is barred. The road to the Desert is shut for now.', east_line: 'The east gate is barred. Beyond it lies the Graveyard.', north_line: 'The north gate is barred. The Frostpine Pass lies beyond it.' });

// When the player pushes at it while it is shut: the bars rattle, and the player is told where it leads and that it is shut.
when('city-gate', 'shut', function (e) {
  const line = e.side === 'west' ? this.west_line : e.side === 'east' ? this.east_line : this.north_line;
  Events.run('Tell', { text: line }, this);
  Events.run('PlaySound', { sound: 'clank' }, this);
});

// When it opens (a City quest that leads through it was taken): a grinding of chains, and the player is told which gate.
when('city-gate', 'open', function (e) {
  Events.run('Tell', { text: 'The ' + e.side + ' ' + this.opened }, this);
  Events.run('PlaySound', { sound: 'gate' }, this);
});

// A palace guard of Highcrest: a gold tabard over royal purple, a white plumed helm, a lilac shield and a gilded halberd. Two stand before
// the Palace's doors. They let in only one the City should honour: whose fate the scholar has read from the sealed scroll, who bears the
// sheathed Oldguard Blade, the old champions' sword, and who brings home the War Banner of the northern watch. A talk tells the player what is
// still missing, or, with all three, the guard opens the doors for the run.

// radius is how wide they are; tunic, legs, hat, hat_height, shield, spear and tip dress them; prompt is the tag over them; needs_reading
// is the quest that must be done (the scholar's reading), needs_blade and needs_banner what must be carried (worn or in the bag);
// reading_line, blade_line and banner_line are what they say when that is the first thing missing, admit_line when the player has all
// three (and the doors open), in_line once they have let the player in.
define('palace-guard', { radius: 14, tunic: '#ffd86b', legs: '#9d7fe0', hat: '#f4f6fb', hat_height: 10, shield: '#c9b6f2', spear: '#e9c46a', tip: '#ffffff', prompt: 'Talk',
  needs_reading: 'scholar', needs_blade: 'sheathed-oldguard-blade', needs_banner: 'war-banner',
  reading_line: 'The Palace opens to the destined only. Has the scholar read your fate? Go to her first.',
  blade_line: 'Destined, are you? Then bear the old champions\' sword, the Oldguard Blade, in its sheath.',
  banner_line: 'One thing more: the War Banner of the northern watch was lost in the Frostpine Pass. Bring it home.',
  admit_line: 'Destined, the Oldguard Blade at your side, and the lost banner home! Open the doors: the Emperor will see you.',
  in_line: 'The Emperor awaits you within, champion.' });

// When the player talks to them: what is still missing, first first; with all three, the doors open (for the run); once in, a nod.
when('palace-guard', 'use', function (e) {
  const s = Events.know('self.admit', this);
  if (s === 'in') { Events.run('Say', { text: this.in_line }, this); Events.run('PlaySound', { sound: 'talk' }, this); return; }
  if (s === 'yes') { Events.run('Admit', {}, this); Events.run('Say', { text: this.admit_line }, this); Events.run('PlaySound', { sound: 'fame' }, this); return; }
  const line = s === 'reading' ? this.reading_line : s === 'blade' ? this.blade_line : this.banner_line;
  Events.run('Say', { text: line }, this);
  Events.run('PlaySound', { sound: 'halt' }, this);
});

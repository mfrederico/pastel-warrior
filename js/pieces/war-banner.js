// The War Banner of the northern watch: a long blue banner with a gold star, on its broken pole, lost when the watchtower in the
// Frostpine Pass fell and kept since by the Frost Troll. One of the three things the Palace asks for (T36).

// title is its name; slot 'bag' means it is carried, not worn; price 0 means it cannot be sold; stack is how many share one bag slot;
// shape, color and trim are how it looks (its cloth and its star); note is the line the bag shows about it; got_line what the player is
// told on taking it up; banner is what shows big (banner_size its letters).
define('war-banner', { title: 'War Banner', slot: 'bag', price: 0, stack: 1, shape: 'banner', color: '#8fb0ea', trim: '#ffd86b', banner: 'The War Banner of the northern watch!', banner_size: 36,
  note: 'a quest item: the lost War Banner of the northern watch; the Palace will want to see it', got_line: 'The War Banner of the northern watch, frozen but whole. The Palace of Highcrest will want to see this.' });

// When it goes into the bag: a line, the banner shown big, and a chime.
when('war-banner', 'stowed', function (e) {
  Events.run('Tell', { text: this.got_line }, this);
  Events.run('Banner', { text: this.banner, size: this.banner_size }, this);
  Events.run('PlaySound', { sound: 'quest' }, this);
});

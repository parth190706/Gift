/**
 * Central personalisation config.
 * Edit recipientName, websiteTitle, password, finalLetter, or signature here.
 * Every chapter, lock screen, and letter reads directly from this single file.
 */
export const personalization = {
  recipientName: 'Akansha',
  websiteTitle: 'A Little World for Akansha',
  tagline: 'Seven little adventures, a thousand little reasons to smile.',
  totalPlannedChapters: 7,
  password: 'AKU',
  signature: 'Someone who wanted to make you smile ♡',
  favoriteTreat: 'ice cream',
  finalLetter: `Hey Akansha,

If you've made it this far, I hope this little world managed to put a smile on your face.

I know these were just a bunch of silly little games, but I wanted to make something a little different. Something that wasn't just another message or another ordinary greeting.

I hope you keep finding little reasons to smile, little things to look forward to, and little moments that make your days beautiful.

And if nothing else, I hope you remember that somewhere, someone took the time to create this tiny universe just to make you happy.

You deserve all the sweetness this world has to offer. Keep smiling, you beautiful human.

With a little extra warmth,
Someone who wanted to make you smile ♡`,
} as const;

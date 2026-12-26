import { personalization } from './personalization';

export interface WheelSegment {
  id: string;
  shortLabel: string;
  fullText: string;
  color: string;
  textColor: string;
}

export interface ChapterMessageContent {
  headline: string;
  paragraphs: string[];
  footnote?: string;
}

export const PROLOGUE_COPY = {
  salutation: `Hey ${personalization.recipientName}...`,
  introLines: [
    'I made a tiny little world for you.',
    "It's filled with silly games, little surprises,",
    'and a few things I wanted you to discover.',
  ],
  openButton: 'Open Your Little Adventure ♡',
  promiseLines: [
    'Before we begin, promise me one thing...',
    "No matter what happens, don't forget to smile.",
  ],
  startButton: "Okay, let's go!",
};

export const WHEEL_SEGMENTS: WheelSegment[] = [
  {
    id: 'smiles',
    shortLabel: 'Endless Smiles',
    fullText: 'A day filled with endless smiles.',
    color: '#F8C8DC',
    textColor: '#563B57',
  },
  {
    id: 'ice-cream',
    shortLabel: 'Free Ice Cream',
    fullText: 'Unlimited ice cream privileges.',
    color: '#FFF1D9',
    textColor: '#563B57',
  },
  {
    id: 'hugs',
    shortLabel: 'Lifetime Hugs',
    fullText: 'A lifetime supply of hugs.',
    color: '#DCD0FF',
    textColor: '#4A3459',
  },
  {
    id: 'hair',
    shortLabel: 'Good Hair Days',
    fullText: 'Zero bad hair days.',
    color: '#FFD9C0',
    textColor: '#563B57',
  },
  {
    id: 'listens',
    shortLabel: 'Always Listens',
    fullText: 'Someone who always listens.',
    color: '#F4D8E6',
    textColor: '#563B57',
  },
  {
    id: 'surprises',
    shortLabel: 'Happy Surprises',
    fullText: 'A pocket full of happy surprises.',
    color: '#E9E1FF',
    textColor: '#4A3459',
  },
  {
    id: 'dreams',
    shortLabel: 'Dreams Come True',
    fullText: 'All your little dreams coming true.',
    color: '#FCE7C8',
    textColor: '#563B57',
  },
  {
    id: 'special',
    shortLabel: "You're Special",
    fullText: "A reminder that you're special.",
    color: '#EFA9C3',
    textColor: '#432844',
  },
];

/**
 * Central completion messages for all seven chapters.
 * Edit any chapter's reveal headline or paragraph copy right here.
 */
export const CHAPTER_MESSAGES: Record<string, ChapterMessageContent> = {
  'chapter-1': {
    headline: 'Looks like the universe has something to say...',
    paragraphs: [
      'You deserve all the beautiful little things this world has to offer. Never settle for less than happiness.',
    ],
  },
  'chapter-2': {
    headline: 'Well, someone clearly has a talent for stealing hearts...',
    paragraphs: [
      'Just a little reminder: the world becomes a little brighter when you smile.',
    ],
  },
  'chapter-3': {
    headline: 'Achievement unlocked: Official Ice Cream Enthusiast!',
    paragraphs: [
      'I hope life gives you as many sweet moments as there are flavours of ice cream. And whenever life gets a little bitter, may you always find a scoop of happiness.',
    ],
  },
  'chapter-4': {
    headline: 'See? Even the stars look prettier when they come together.',
    paragraphs: [
      'Some people have this beautiful way of making ordinary moments feel special. Never underestimate the magic you bring into people’s lives.',
    ],
  },
  'chapter-5': {
    headline: 'Look at that... all the little pieces found their way home.',
    paragraphs: [
      "Maybe that's what makes little moments so beautiful. It's never about everything being perfect. Sometimes it's just about finding happiness in the little pieces.",
    ],
  },
  'chapter-6': {
    headline: 'Achievement unlocked: Keeper of Little Wonders!',
    paragraphs: [
      'I hope you never lose that little spark inside you. The world has enough ordinary things already. Keep being wonderfully, unapologetically you.',
    ],
  },
  'chapter-7': {
    headline: 'Well, well... someone has a pretty good memory!',
    paragraphs: [
      "And that's the end of our little adventures. Seven games, seven little surprises, and one last secret waiting to be discovered.",
    ],
  },
};

export const SECRET_LOCK_COPY = {
  leadIn: 'Some little secrets are worth unlocking.',
  hints: [
    "It's a little word that starts with A...",
    "Three letters. That's all you need.",
  ],
  wrongFeedback: 'Not quite, little detective!',
  unlockButton: 'Unlock Secret ♡',
};

export const LOVE_LETTER_COPY = {
  heading: `For ${personalization.recipientName}, with a little extra love ♡`,
  endingLine1: "And that's how our little story ends...",
  endingLine2: 'But the best little moments are the ones we carry with us.',
  replayButton: 'Read It Again ♡',
  backButton: 'Back to Our Little World',
};

export const PART_ONE_BOOKMARK = {
  title: 'A Bookmark in the Story',
  message:
    `You made it through the first four chapters, ${personalization.recipientName}. Keep this little world safe — the next chapters and a secret letter are waiting just beyond this page.`,
  note: 'Turn the page to continue into Chapter 5.',
};

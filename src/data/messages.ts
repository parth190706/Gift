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
    'and a few lil secrets I wanna tell yuh..!',
  ],
  openButton: 'Open Your Little Adventure ♡',
  promiseLines: [
    'Before we begin, promise me one thing...',
    "No matter what happens, don't forget to smile..♡",
  ],
  startButton: "Okay, let's gooo!",
};

export const WHEEL_SEGMENTS: WheelSegment[] = [
  {
    id: 'cuddles',
    shortLabel: 'Goodnight Cuddles',
    fullText: 'Goodnight Cuddles for my baby..',
    color: '#F8C8DC',
    textColor: '#563B57',
  },
  {
    id: 'ice-cream',
    shortLabel: 'Ice Cream Party',
    fullText: 'Ice Cream for my baby..',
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
    id: 'kisses',
    shortLabel: 'Unlimited kisses.',
    fullText: 'Unlimited kisses for my boo..',
    color: '#FFD9C0',
    textColor: '#563B57',
  },
  {
    id: 'fries',
    shortLabel: 'Truffle fries',
    fullText: 'Truffle fries for you..',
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
    shortLabel: 'Late night long talks',
    fullText: 'Late night long talks with your favourite person...',
    color: '#FCE7C8',
    textColor: '#563B57',
  },
  {
    id: 'movie',
    shortLabel: "Movie date wimme..",
    fullText: "A movie date with me",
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
      'Ekdam jaise yuh stole mine..!! Cmon akansha thats not fair , thats crimee..',
    ],
  },
  'chapter-3': {
    headline: 'Achievement unlocked: Official Ice Cream 🍦 Enthusiast!',
    paragraphs: [
      'I hope life gives you as many sweet moments as there are flavours of ice cream. And whenever life gets a little bitter, may you always find a scoop of happiness..😘❤️',
    ],
  },
  'chapter-4': {
    headline: 'See? Even the stars look prettier when they come together.',
    paragraphs: [
      ' And..Hum dono bhi kisi star se kam thodi hai..😋',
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
      'I hope you never lose that little spark inside you...The world has enough ordinary things already. Keep being wonderfully, unapologetically you..😘',
    ],
  },
  'chapter-7': {
    headline: 'Well, well... someone has a pretty good memory I see!',
    paragraphs: [
      "Chalo I am glad ki aapse yeh lvl pura ho gya 😂..It was a test taaki aap mujhe na bhul jaao kabhi..🥺",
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

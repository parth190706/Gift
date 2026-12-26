import type { ComponentType } from 'react';
import { Chapter1SpinWheel } from '../chapters/Chapter1SpinWheel';
import { Chapter2Cupid } from '../chapters/Chapter2Cupid';
import { Chapter3IceCream } from '../chapters/Chapter3IceCream';
import { Chapter4ConnectStars } from '../chapters/Chapter4ConnectStars';
import { Chapter5Puzzle } from '../chapters/Chapter5Puzzle';
import { Chapter6Fireflies } from '../chapters/Chapter6Fireflies';
import { Chapter7Memory } from '../chapters/Chapter7Memory';
import { FinalLoveLetter } from '../chapters/FinalLoveLetter';
import { FinalSecretLock } from '../chapters/FinalSecretLock';
import { Prologue } from '../chapters/Prologue';
import type { ChapterCompletionPayload } from '../hooks/useProgress';
import type { SoundApi } from '../hooks/useSound';
import { STORYBOOK_ASSETS } from './assets';

export type ChapterTheme =
  | 'blush'
  | 'peach'
  | 'strawberry'
  | 'starlight'
  | 'midnight'
  | 'lavender'
  | 'treasure'
  | 'letter';

export interface ChapterComponentProps {
  chapter: ChapterDefinition;
  isCompleted: boolean;
  hasNextChapter: boolean;
  savedResult?: ChapterCompletionPayload;
  onComplete: (payload?: ChapterCompletionPayload) => void;
  onNext: () => void;
  onReturnToOverview?: () => void;
  playSfx: SoundApi;
}

export interface ChapterDefinition {
  id: string;
  order: number;
  code: string;
  navLabel: string;
  title: string;
  subtitle: string;
  theme: ChapterTheme;
  backgroundImage?: string;
  nextButtonLabel: string;
  component: ComponentType<ChapterComponentProps>;
}

/**
 * Central Chapter Registry — Complete Storybook:
 * Prologue -> Ch. 1 -> Ch. 2 -> Ch. 3 -> Ch. 4 -> Ch. 5 -> Ch. 6 -> Ch. 7 -> Secret Lock -> Love Letter
 */
export const PART_ONE_CHAPTERS: ChapterDefinition[] = [
  {
    id: 'prologue',
    order: 0,
    code: '',
    navLabel: 'Intro',
    title: 'A Welcome Letter',
    subtitle: 'Open the envelope to begin your little adventure.',
    theme: 'blush',
    backgroundImage: STORYBOOK_ASSETS.prologueBg,
    nextButtonLabel: "Okay, let's go!",
    component: Prologue,
  },
  {
    id: 'chapter-1',
    order: 1,
    code: '01',
    navLabel: '1',
    title: 'A Wheel Full of Wishes',
    subtitle: "Let's see what the universe has secretly planned for you.",
    theme: 'blush',
    backgroundImage: STORYBOOK_ASSETS.prologueBg,
    nextButtonLabel: 'Collect My Wish ♡',
    component: Chapter1SpinWheel,
  },
  {
    id: 'chapter-2',
    order: 2,
    code: '02',
    navLabel: '2',
    title: 'Cupid Needs Your Help',
    subtitle: 'Apparently, even Cupid needs a little practice.',
    theme: 'peach',
    backgroundImage: STORYBOOK_ASSETS.cupidBg,
    nextButtonLabel: 'On to the Next Adventure ♡',
    component: Chapter2Cupid,
  },
  {
    id: 'chapter-3',
    order: 3,
    code: '03',
    navLabel: '3',
    title: 'The Great Ice Cream Rescue',
    subtitle: 'Emergency! All the ice creams are falling!',
    theme: 'strawberry',
    backgroundImage: STORYBOOK_ASSETS.iceCreamBg,
    nextButtonLabel: "Sweet! Let's Continue ♡",
    component: Chapter3IceCream,
  },
  {
    id: 'chapter-4',
    order: 4,
    code: '04',
    navLabel: '4',
    title: 'A Heart Written in Stars',
    subtitle: 'Some beautiful things just need a little connection.',
    theme: 'starlight',
    backgroundImage: STORYBOOK_ASSETS.starlightBg,
    nextButtonLabel: 'Turn the Page ♡',
    component: Chapter4ConnectStars,
  },
];

export const PART_TWO_CHAPTERS: ChapterDefinition[] = [
  {
    id: 'chapter-5',
    order: 5,
    code: '05',
    navLabel: '5',
    title: 'The Missing Pieces',
    subtitle: 'Every little piece has its own place.',
    theme: 'blush',
    backgroundImage: STORYBOOK_ASSETS.prologueBg,
    nextButtonLabel: 'Find Another Little Surprise ♡',
    component: Chapter5Puzzle,
  },
  {
    id: 'chapter-6',
    order: 6,
    code: '06',
    navLabel: '6',
    title: 'A Pocket Full of Magic',
    subtitle: "Some little moments disappear quickly. Let's catch a few.",
    theme: 'midnight',
    backgroundImage: STORYBOOK_ASSETS.fireflyBg,
    nextButtonLabel: 'One Last Game ♡',
    component: Chapter6Fireflies,
  },
  {
    id: 'chapter-7',
    order: 7,
    code: '07',
    navLabel: '7',
    title: 'A Match Made in the Stars',
    subtitle: "Let's see how good your memory really is!",
    theme: 'lavender',
    backgroundImage: STORYBOOK_ASSETS.memoryBg,
    nextButtonLabel: 'Discover the Final Secret ♡',
    component: Chapter7Memory,
  },
  {
    id: 'final-lock',
    order: 8,
    code: '',
    navLabel: 'Lock',
    title: 'The Last Little Secret',
    subtitle: "There's something I've been saving just for you.",
    theme: 'treasure',
    backgroundImage: STORYBOOK_ASSETS.secretLockBg,
    nextButtonLabel: 'Open Your Letter ♡',
    component: FinalSecretLock,
  },
  {
    id: 'final-letter',
    order: 9,
    code: '',
    navLabel: 'Letter',
    title: 'A Letter for You',
    subtitle: 'A quiet little note at the end of the story.',
    theme: 'letter',
    backgroundImage: STORYBOOK_ASSETS.prologueBg,
    nextButtonLabel: 'Read It Again ♡',
    component: FinalLoveLetter,
  },
];

export const CHAPTER_REGISTRY: ChapterDefinition[] = [
  ...PART_ONE_CHAPTERS,
  ...PART_TWO_CHAPTERS,
];

export function registerChapters(extraChapters: ChapterDefinition[]): ChapterDefinition[] {
  const existingIds = new Set(CHAPTER_REGISTRY.map((c) => c.id));
  for (const ch of extraChapters) {
    if (!existingIds.has(ch.id)) {
      CHAPTER_REGISTRY.push(ch);
      existingIds.add(ch.id);
    }
  }
  CHAPTER_REGISTRY.sort((a, b) => a.order - b.order);
  return CHAPTER_REGISTRY;
}

import type { ComponentType } from 'react';
import { Chapter1SpinWheel } from '../chapters/Chapter1SpinWheel';
import { Chapter2Cupid } from '../chapters/Chapter2Cupid';
import { Chapter3IceCream } from '../chapters/Chapter3IceCream';
import { Chapter4ConnectStars } from '../chapters/Chapter4ConnectStars';
import { Prologue } from '../chapters/Prologue';
import type { ChapterCompletionPayload } from '../hooks/useProgress';
import type { SoundApi } from '../hooks/useSound';
import { STORYBOOK_ASSETS } from './assets';

export type ChapterTheme = 'blush' | 'peach' | 'strawberry' | 'starlight';

export interface ChapterComponentProps {
  chapter: ChapterDefinition;
  isCompleted: boolean;
  hasNextChapter: boolean;
  savedResult?: ChapterCompletionPayload;
  onComplete: (payload?: ChapterCompletionPayload) => void;
  onNext: () => void;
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
 * Central Chapter Registry (Part 1: Prologue + Chapters 1–4).
 *
 * PART 2 INTEGRATION CONTRACT:
 * Import Chapters 5–7, Final Password Lock, and Love Letter here and append
 * them to CHAPTER_REGISTRY in order (order: 5, 6, 7, 8, 9), OR pass them to
 * registerChapters([...]) before rendering <App />. No existing chapter,
 * game component, or progress hook needs to be modified.
 */
export const PART_ONE_CHAPTERS: ChapterDefinition[] = [
  {
    id: 'prologue',
    order: 0,
    code: '',
    navLabel: 'Prologue',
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
    navLabel: 'Ch. 1',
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
    navLabel: 'Ch. 2',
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
    navLabel: 'Ch. 3',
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
    navLabel: 'Ch. 4',
    title: 'A Heart Written in Stars',
    subtitle: 'Some beautiful things just need a little connection.',
    theme: 'starlight',
    backgroundImage: STORYBOOK_ASSETS.starlightBg,
    nextButtonLabel: 'Turn the Page ♡',
    component: Chapter4ConnectStars,
  },
];

export const CHAPTER_REGISTRY: ChapterDefinition[] = [...PART_ONE_CHAPTERS];

/**
 * Helper for Part 2 to append additional chapters dynamically without altering Part 1 files.
 */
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

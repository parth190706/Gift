import { Check, Lock } from 'lucide-react';
import type { ChapterDefinition } from '../data/chapters';

interface ProgressIndicatorProps {
  chapters: ChapterDefinition[];
  currentChapterId: string;
  completedIds: string[];
  isUnlocked: (id: string) => boolean;
  onSelect: (id: string) => void;
  darkSurface?: boolean;
}

/**
 * Compact single-line progress navigation strip supporting all 10 pages
 * (Prologue + Chapters 1–7 + Lock + Letter). Locked pages cannot be skipped.
 */
export function ProgressIndicator({
  chapters,
  currentChapterId,
  completedIds,
  isUnlocked,
  onSelect,
  darkSurface = false,
}: ProgressIndicatorProps) {
  return (
    <nav aria-label="Storybook chapters" className="flex items-center gap-0.5 sm:gap-1">
      {chapters.map((chapter) => {
        const unlocked = isUnlocked(chapter.id);
        const completed = completedIds.includes(chapter.id);
        const active = chapter.id === currentChapterId;

        return (
          <button
            key={chapter.id}
            type="button"
            disabled={!unlocked}
            onClick={() => unlocked && onSelect(chapter.id)}
            aria-current={active ? 'page' : undefined}
            aria-label={`${chapter.title}${!unlocked ? ' (locked)' : completed ? ' (completed)' : ''}`}
            title={unlocked ? chapter.title : `Complete previous chapter to unlock ${chapter.title}`}
            className={`group relative flex items-center gap-1 whitespace-nowrap shrink-0 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 ${
              !unlocked
                ? darkSurface
                  ? 'cursor-not-allowed text-[#DCD0FF]/35'
                  : 'cursor-not-allowed text-[#563B57]/30'
                : active
                ? darkSurface
                  ? 'bg-[#E8C77A]/25 text-[#FFF8ED] ring-1 ring-[#E8C77A]/55 cursor-pointer'
                  : 'bg-[#F8C8DC]/75 text-[#3E2A3F] cursor-pointer'
                : darkSurface
                ? 'text-[#DCD0FF]/82 hover:bg-white/10 hover:text-[#FFF8ED] cursor-pointer'
                : 'text-[#563B57]/78 hover:bg-[#563B57]/6 hover:text-[#3E2A3F] cursor-pointer'
            } ${darkSurface ? 'focus-visible:ring-[#E8C77A]' : 'focus-visible:ring-[#EFA9C3]'}`}
          >
            {!unlocked ? (
              <Lock className="h-2.5 w-2.5 opacity-60" aria-hidden="true" />
            ) : completed ? (
              <Check className="h-2.5 w-2.5 text-[#C27896]" aria-hidden="true" />
            ) : null}
            <span>{chapter.navLabel}</span>
          </button>
        );
      })}
    </nav>
  );
}

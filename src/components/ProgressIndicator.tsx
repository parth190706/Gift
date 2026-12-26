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
 * Clean single-line chapter progress navigation strip.
 * Locked chapters cannot be clicked or skipped.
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
    <nav aria-label="Storybook chapters" className="flex items-center gap-1 sm:gap-2">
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
            aria-label={`${chapter.navLabel}${!unlocked ? ' (locked)' : completed ? ' (completed)' : ''}`}
            title={unlocked ? chapter.navLabel : `Complete previous chapter to unlock ${chapter.navLabel}`}
            className={`group relative flex items-center gap-1 whitespace-nowrap shrink-0 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 ${
              !unlocked
                ? darkSurface
                  ? 'cursor-not-allowed text-[#DCD0FF]/35'
                  : 'cursor-not-allowed text-[#563B57]/30'
                : active
                ? darkSurface
                  ? 'bg-[#E8C77A]/22 text-[#FFF8ED] ring-1 ring-[#E8C77A]/50 cursor-pointer'
                  : 'bg-[#F8C8DC]/65 text-[#3E2A3F] cursor-pointer'
                : darkSurface
                ? 'text-[#DCD0FF]/80 hover:bg-white/10 hover:text-[#FFF8ED] cursor-pointer'
                : 'text-[#563B57]/75 hover:bg-[#563B57]/6 hover:text-[#3E2A3F] cursor-pointer'
            } ${darkSurface ? 'focus-visible:ring-[#E8C77A]' : 'focus-visible:ring-[#EFA9C3]'}`}
          >
            <span className="flex items-center gap-1">
              {!unlocked ? (
                <Lock className="h-3 w-3 opacity-60" aria-hidden="true" />
              ) : completed ? (
                <Check className="h-3 w-3 text-[#C27896]" aria-hidden="true" />
              ) : null}
              <span>{chapter.navLabel}</span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}

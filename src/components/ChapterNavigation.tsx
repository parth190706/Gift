import { ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import type { ChapterDefinition } from '../data/chapters';

interface ChapterNavigationProps {
  prevChapter?: ChapterDefinition | null;
  nextChapter?: ChapterDefinition | null;
  isCurrentCompleted: boolean;
  onPrev: () => void;
  onNext: () => void;
  darkSurface?: boolean;
  nextLabelOverride?: string;
}

export function ChapterNavigation({
  prevChapter,
  nextChapter,
  isCurrentCompleted,
  onPrev,
  onNext,
  darkSurface = false,
  nextLabelOverride,
}: ChapterNavigationProps) {
  const prevClass = darkSurface
    ? 'text-[#DCD0FF]/85 hover:text-[#FFF8ED] hover:bg-white/10'
    : 'text-[#563B57]/80 hover:text-[#3E2A3F] hover:bg-[#563B57]/8';

  return (
    <div className="mx-auto mt-10 flex w-full max-w-3xl items-center justify-between gap-4 border-t border-current/10 pt-5">
      <div>
        {prevChapter && (
          <button
            type="button"
            onClick={onPrev}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${prevClass}`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{prevChapter.navLabel}</span>
          </button>
        )}
      </div>

      <div>
        {nextChapter && (
          <button
            type="button"
            disabled={!isCurrentCompleted}
            onClick={onNext}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
              isCurrentCompleted
                ? darkSurface
                  ? 'bg-[#E8C77A] text-[#3B263F] hover:bg-[#F1D592] shadow-md cursor-pointer'
                  : 'bg-[#563B57] text-[#FFF8ED] hover:bg-[#6A4A6B] shadow-md cursor-pointer'
                : darkSurface
                ? 'bg-white/8 text-[#DCD0FF]/45 cursor-not-allowed'
                : 'bg-[#563B57]/10 text-[#563B57]/45 cursor-not-allowed'
            }`}
          >
            {!isCurrentCompleted && <Lock className="h-3.5 w-3.5" />}
            <span>
              {nextLabelOverride ??
                (isCurrentCompleted
                  ? `Next: ${nextChapter.navLabel}`
                  : `Finish to unlock ${nextChapter.navLabel}`)}
            </span>
            {isCurrentCompleted && <ArrowRight className="h-4 w-4" />}
          </button>
        )}
      </div>
    </div>
  );
}

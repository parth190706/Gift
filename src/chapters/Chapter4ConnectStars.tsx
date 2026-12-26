import { motion, useReducedMotion } from 'framer-motion';
import { Bookmark, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ChapterHeader } from '../components/ChapterHeader';
import { FloatingParticles } from '../components/FloatingParticles';
import { MessageReveal } from '../components/MessageReveal';
import type { ChapterComponentProps } from '../data/chapters';
import { CHAPTER_MESSAGES, PART_ONE_BOOKMARK } from '../data/messages';
import { ConnectDotsGame } from '../games/ConnectDotsGame';

export function Chapter4ConnectStars({
  chapter,
  isCompleted,
  hasNextChapter,
  onComplete,
  onNext,
  playSfx,
}: ChapterComponentProps) {
  const prefersReduced = useReducedMotion();
  const [revealed, setRevealed] = useState(isCompleted);
  const [showBookmark, setShowBookmark] = useState(false);
  const msg = CHAPTER_MESSAGES['chapter-4'];

  const handleWin = () => {
    setRevealed(true);
    onComplete({
      headline: msg.headline,
      message: msg.paragraphs[0],
    });
  };

  const handleTurnPage = () => {
    playSfx.playPageTurn();
    if (hasNextChapter) {
      onNext();
    } else {
      setShowBookmark(true);
    }
  };

  return (
    <section className="relative flex w-full flex-col items-center">
      <FloatingParticles theme="stars" density={26} />

      <div className="relative z-10 w-full">
        <ChapterHeader
          eyebrow="Chapter 04"
          title={chapter.title}
          subtitle={chapter.subtitle}
          darkSurface
        />

        {!revealed ? (
          <ConnectDotsGame sound={playSfx} onWin={handleWin} />
        ) : !showBookmark ? (
          <MessageReveal
            darkSurface
            accentNote="Constellation complete"
            headline={msg.headline}
            paragraphs={msg.paragraphs}
            ctaLabel={chapter.nextButtonLabel}
            onCta={handleTurnPage}
            onReplay={() => {
              playSfx.playClick();
              setRevealed(false);
              setShowBookmark(false);
            }}
            replayLabel="Trace Again"
          />
        ) : (
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-6 w-full max-w-xl rounded-3xl border border-[#E8C77A]/45 bg-[#2A1D38]/92 p-8 text-center text-[#FFF8ED] shadow-[0_24px_60px_-20px_rgba(10,5,20,0.8)]"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#E8C77A]/20 text-[#FFE8A3]">
              <Bookmark className="h-5 w-5" />
            </div>
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">
              {PART_ONE_BOOKMARK.title}
            </h2>
            <p className="font-handwritten mt-4 text-[1.75rem] leading-[1.35] text-[#F5E8FF]">
              {PART_ONE_BOOKMARK.message}
            </p>
            <p className="mt-4 text-xs text-[#DCD0FF]/70">{PART_ONE_BOOKMARK.note}</p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playSfx.playClick();
                  setShowBookmark(false);
                }}
                className="rounded-full bg-[#E8C77A] px-6 py-2.5 text-sm font-bold text-[#35203A] hover:bg-[#F3D898] cursor-pointer"
              >
                Back to Star Message
              </button>
              <button
                type="button"
                onClick={() => {
                  playSfx.playClick();
                  setShowBookmark(false);
                  setRevealed(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-[#DCD0FF] hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay Chapter 04</span>
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

import { motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Heart, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FloatingParticles } from '../components/FloatingParticles';
import type { ChapterComponentProps } from '../data/chapters';
import { LOVE_LETTER_COPY } from '../data/messages';
import { personalization } from '../data/personalization';

export function FinalLoveLetter({
  onComplete,
  onReturnToOverview,
  playSfx,
}: ChapterComponentProps & { onReturnToOverview?: () => void }) {
  const prefersReduced = useReducedMotion();
  const paragraphs = useMemo(
    () =>
      personalization.finalLetter
        .split(/\n{2,}/)
        .map((block) => block.trim())
        .filter(Boolean),
    []
  );

  const [visibleCount, setVisibleCount] = useState(prefersReduced ? paragraphs.length : 1);
  const [showEnding, setShowEnding] = useState(prefersReduced ?? false);
  const [readKey, setReadKey] = useState(0);

  // Mark final chapter completed once viewed
  useEffect(() => {
    onComplete({ message: 'Final letter read' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gentle paragraph-by-paragraph handwritten reveal
  useEffect(() => {
    if (prefersReduced) {
      setVisibleCount(paragraphs.length);
      setShowEnding(true);
      return;
    }

    setVisibleCount(1);
    setShowEnding(false);

    const timers: number[] = [];
    paragraphs.forEach((_, idx) => {
      if (idx === 0) return;
      const t = window.setTimeout(() => {
        setVisibleCount(idx + 1);
        if (idx === paragraphs.length - 1) {
          const endTimer = window.setTimeout(() => {
            setShowEnding(true);
            playSfx.playSparkle();
          }, 1100);
          timers.push(endTimer);
        }
      }, idx * 950);
      timers.push(t);
    });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [paragraphs, playSfx, prefersReduced, readKey]);

  const handleReadAgain = () => {
    playSfx.playPageTurn();
    setReadKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="relative flex w-full flex-col items-center pb-10">
      <FloatingParticles theme="petals" density={16} />
      <FloatingParticles theme="hearts" density={10} />

      {/* Heading */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 mb-7 max-w-2xl text-center"
      >
        <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-[#8C5E74]">
          The Final Page
        </p>
        <h1 className="font-display text-[clamp(1.85rem,3.6vw,2.75rem)] font-semibold leading-tight text-[#3E2A3F]">
          {LOVE_LETTER_COPY.heading}
        </h1>
      </motion.div>

      {/* Vintage Open-Book Letter Card */}
      <motion.article
        key={readKey}
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="paper-card paper-texture relative z-10 w-full max-w-2xl overflow-hidden rounded-[2rem] border-2 border-[#E8C77A]/55 p-7 sm:p-12"
      >
        {/* Inner fine vintage frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-[1.4rem] border border-[#E8C77A]/35"
        />

        {/* Decorative Heart Wax Seal at Top Center */}
        <div className="mb-6 flex justify-center">
          <div className="wax-seal-btn flex h-12 w-12 items-center justify-center rounded-full text-[#FFF8ED]">
            <Heart className="h-5 w-5 fill-[#FFF8ED]" />
          </div>
        </div>

        {/* Handwritten Letter Body */}
        <div className="relative space-y-5 px-1 sm:px-4">
          {paragraphs.map((block, idx) => {
            const shown = idx < visibleCount;
            const lines = block.split('\n');
            return (
              <motion.div
                key={idx}
                initial={false}
                animate={{
                  opacity: shown ? 1 : 0,
                  y: shown ? 0 : 12,
                }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="font-handwritten text-[1.72rem] leading-[1.38] text-[#4C324E] sm:text-[1.95rem]"
              >
                {lines.map((line, lIdx) => (
                  <p key={lIdx} className={lIdx > 0 ? 'mt-0.5' : ''}>
                    {line}
                  </p>
                ))}
              </motion.div>
            );
          })}
        </div>

        {/* Skip button while writing if impatient */}
        {visibleCount < paragraphs.length && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => {
                setVisibleCount(paragraphs.length);
                setShowEnding(true);
              }}
              className="text-xs font-semibold text-[#8C5E74] underline decoration-dotted underline-offset-4 hover:text-[#563B57] cursor-pointer"
            >
              Show whole letter now
            </button>
          </div>
        )}
      </motion.article>

      {/* Emotional Ending Sequence */}
      {showEnding && (
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mt-10 flex max-w-lg flex-col items-center text-center"
        >
          <p className="font-display text-xl font-semibold text-[#563B57] sm:text-2xl">
            {LOVE_LETTER_COPY.endingLine1}
          </p>
          <motion.p
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55, duration: 0.7 }}
            className="font-handwritten mt-2 text-[1.8rem] text-[#8C5E74]"
          >
            {LOVE_LETTER_COPY.endingLine2}
          </motion.p>

          {/* Glowing Animated Heart */}
          <motion.div
            animate={prefersReduced ? undefined : { scale: [1, 1.12, 1] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
            className="my-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#F8C8DC]/50 shadow-[0_0_36px_rgba(239,169,195,0.75)]"
          >
            <Heart className="h-8 w-8 fill-[#D46A8E] text-[#D46A8E]" />
          </motion.div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleReadAgain}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#563B57] px-7 py-3 text-sm font-bold text-[#FFF8ED] shadow-md transition-transform hover:scale-[1.03] hover:bg-[#6A4A6B] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{LOVE_LETTER_COPY.replayButton}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSfx.playPageTurn();
                onReturnToOverview?.();
              }}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#563B57]/25 bg-[#FFF8ED]/85 px-6 py-3 text-sm font-bold text-[#563B57] shadow-sm hover:bg-[#FFF8ED] cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              <span>{LOVE_LETTER_COPY.backButton}</span>
            </button>
          </div>
        </motion.div>
      )}
    </section>
  );
}

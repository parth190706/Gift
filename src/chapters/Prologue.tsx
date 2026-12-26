import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { Envelope } from '../components/Envelope';
import { FloatingParticles } from '../components/FloatingParticles';
import type { ChapterComponentProps } from '../data/chapters';
import { PROLOGUE_COPY } from '../data/messages';
import { personalization } from '../data/personalization';

export function Prologue({ isCompleted, onComplete, onNext, playSfx }: ChapterComponentProps) {
  const prefersReduced = useReducedMotion();
  const [opened, setOpened] = useState(isCompleted);
  const [showPromise, setShowPromise] = useState(isCompleted);

  const handleOpen = () => {
    if (opened) return;
    playSfx.playSparkle();
    setOpened(true);
    window.setTimeout(() => setShowPromise(true), prefersReduced ? 150 : 750);
  };

  const handleStart = () => {
    playSfx.playPageTurn();
    onComplete({ message: 'Storybook opened' });
    onNext();
  };

  return (
    <section className="relative flex w-full flex-1 flex-col items-center justify-center py-6 sm:py-10">
      <FloatingParticles theme="hearts" density={16} />
      <FloatingParticles theme="sparkles" density={12} />

      {/* Quiet storybook title above envelope */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`relative z-10 text-center transition-all duration-500 ${
          opened ? 'mb-28 sm:mb-32' : 'mb-12 sm:mb-14'
        }`}
      >
        <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-[#8C5E74]">
          A Little Storybook
        </p>
        <h1 className="font-display text-[clamp(2rem,4vw,3.15rem)] font-semibold leading-[1.1] text-[#3E2A3F]">
          {personalization.websiteTitle}
        </h1>
        <p className="mt-2.5 text-sm text-[#6B4E6C] sm:text-base">
          {personalization.tagline}
        </p>
      </motion.div>

      <div className="relative z-10 flex w-full flex-col items-center">
        <Envelope
          isOpen={opened}
          onOpen={handleOpen}
          salutation={PROLOGUE_COPY.salutation}
          lines={PROLOGUE_COPY.introLines}
          buttonLabel={PROLOGUE_COPY.openButton}
          signature={personalization.signature}
        />

        {showPromise && (
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="paper-card relative z-30 mt-10 w-full max-w-md rounded-3xl px-7 py-6 text-center"
          >
            <div className="space-y-1">
              {PROLOGUE_COPY.promiseLines.map((line, i) => (
                <p key={i} className="font-handwritten text-[1.75rem] leading-snug text-[#563B57]">
                  {line}
                </p>
              ))}
            </div>
            <button
              type="button"
              onClick={handleStart}
              className="mt-5 inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#563B57] px-8 py-3 text-sm font-bold text-[#FFF8ED] shadow-[0_12px_26px_-8px_rgba(86,59,87,0.45)] transition-transform duration-150 hover:scale-[1.03] hover:bg-[#6A4A6B] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C77A] cursor-pointer"
            >
              {PROLOGUE_COPY.startButton}
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
}

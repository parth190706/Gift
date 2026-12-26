import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Check, KeyRound, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ChapterHeader } from '../components/ChapterHeader';
import { FloatingParticles } from '../components/FloatingParticles';
import type { ChapterComponentProps } from '../data/chapters';
import { LOCK_COPY, LOCK_QUESTIONS, validateLockAnswer } from '../data/lockQuestions';

export function FinalSecretLock({
  chapter,
  isCompleted,
  onComplete,
  onNext,
  playSfx,
}: ChapterComponentProps) {
  const prefersReduced = useReducedMotion();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const totalQuestions = LOCK_QUESTIONS.length;

  const [revealedCount, setRevealedCount] = useState(isCompleted ? totalQuestions : 0);
  const [questionIndex, setQuestionIndex] = useState(
    isCompleted ? totalQuestions - 1 : 0
  );
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'correct'; text: string } | null>(null);
  const [justRevealedSlot, setJustRevealedSlot] = useState<number | null>(null);
  const [advancing, setAdvancing] = useState(false);
  const [unlocked, setUnlocked] = useState(isCompleted);
  const [openingBook, setOpeningBook] = useState(false);

  const currentQuestion = LOCK_QUESTIONS[questionIndex];
  const progressRatio = revealedCount / totalQuestions; // 0 -> 1

  const sparkBurst = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return {
          id: i,
          x: Math.cos(angle) * (46 + (i % 2) * 18),
          y: Math.sin(angle) * (46 + (i % 2) * 18),
          color: i % 2 === 0 ? '#FFE8A3' : '#F8C8DC',
        };
      }),
    []
  );

  // Focus input neatly when moving to a new question
  useEffect(() => {
    if (!unlocked && !advancing) {
      const id = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 180);
      return () => window.clearTimeout(id);
    }
  }, [advancing, questionIndex, unlocked]);

  const handleSubmit = useCallback(
    (e?: FormEvent) => {
      e?.preventDefault();
      if (unlocked || advancing) return;

      if (!answer.trim()) {
        setFeedback({ kind: 'error', text: LOCK_COPY.emptyFeedback });
        return;
      }

      const isCorrect = validateLockAnswer(currentQuestion, answer);

      if (!isCorrect) {
        playSfx.playError();
        setFeedback({ kind: 'error', text: LOCK_COPY.wrongFeedback });
        setShaking(true);
        window.setTimeout(() => setShaking(false), 450);
        return;
      }

      // Correct answer! Reveal this question's digit with click + sparkle
      const slotIdx = questionIndex;
      const nextRevealed = slotIdx + 1;
      setAdvancing(true);
      setRevealedCount(nextRevealed);
      setJustRevealedSlot(slotIdx);
      setFeedback({ kind: 'correct', text: currentQuestion.correctReply });
      playSfx.playTick();
      window.setTimeout(() => playSfx.playStarConnect(slotIdx + 2), 90);

      window.setTimeout(() => {
        setJustRevealedSlot(null);
      }, 900);

      if (nextRevealed < totalQuestions) {
        window.setTimeout(() => {
          setQuestionIndex(nextRevealed);
          setAnswer('');
          setShowHint(false);
          setFeedback(null);
          setAdvancing(false);
        }, prefersReduced ? 450 : 1250);
      } else {
        // All 4 digits revealed -> grand unlock sequence!
        window.setTimeout(() => {
          setUnlocked(true);
          playSfx.playWin();
          onComplete({ message: 'Golden heart lock unlocked!' });
          window.setTimeout(() => {
            setOpeningBook(true);
            playSfx.playSparkle();
          }, prefersReduced ? 350 : 1200);
          window.setTimeout(() => {
            onNext();
          }, prefersReduced ? 650 : 2500);
        }, prefersReduced ? 350 : 900);
      }
    },
    [
      advancing,
      answer,
      currentQuestion,
      onComplete,
      onNext,
      playSfx,
      prefersReduced,
      questionIndex,
      totalQuestions,
      unlocked,
    ]
  );

  // Progressive brightness glow for the heart padlock
  const auraOpacity = 0.25 + progressRatio * 0.65;
  const auraSize = 18 + progressRatio * 34;

  return (
    <section className="relative flex w-full flex-col items-center">
      <FloatingParticles theme={unlocked ? 'hearts' : 'sparkles'} density={unlocked ? 26 : 18} />

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center text-center">
        <ChapterHeader
          eyebrow="The Final Lock"
          title={chapter.title}
          subtitle={chapter.subtitle}
          darkSurface
        />

        {/* Progressive golden radial halo behind lock */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative flex items-center justify-center"
        >
          <div
            className="absolute rounded-full bg-[#FFE49A] transition-all duration-700"
            style={{
              width: `${130 + progressRatio * 90}px`,
              height: `${130 + progressRatio * 90}px`,
              opacity: unlocked ? 0.55 : auraOpacity * 0.42,
              filter: `blur(${auraSize}px)`,
            }}
          />

          {/* Golden burst ring on final unlock */}
          {unlocked && !prefersReduced && (
            <motion.div
              initial={{ scale: 0.4, opacity: 0.9 }}
              animate={{ scale: 2.8, opacity: 0 }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              className="absolute h-40 w-40 rounded-full bg-[#FFE8A3]/75 blur-2xl"
            />
          )}

          {/* Antique Golden Heart Padlock */}
          <motion.div
            animate={
              shaking && !prefersReduced
                ? { x: [-9, 9, -7, 7, -3, 3, 0] }
                : unlocked && !prefersReduced
                ? { scale: [1, 1.1, 1.04], y: [0, -8, -4] }
                : justRevealedSlot !== null && !prefersReduced
                ? { scale: [1, 1.06, 1] }
                : { y: 0 }
            }
            transition={{ duration: shaking ? 0.4 : 0.5 }}
            className="relative my-2"
          >
            <svg width="144" height="158" viewBox="0 0 160 176" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="mysteryGoldPadlock" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={progressRatio >= 0.5 ? '#FFF8CE' : '#FFF0B8'} />
                  <stop offset="48%" stopColor={progressRatio >= 0.75 ? '#F6D782' : '#E8C77A'} />
                  <stop offset="100%" stopColor={progressRatio >= 1 ? '#D6A845' : '#B88B3A'} />
                </linearGradient>
                <filter id="mysteryLockAura" x="-45%" y="-45%" width="190%" height="190%">
                  <feGaussianBlur stdDeviation={5 + progressRatio * 7} result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Shackle (swings open on unlock!) */}
              <motion.g
                initial={false}
                animate={{
                  rotate: unlocked ? -30 : 0,
                  y: unlocked ? -13 : 0,
                }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '52px 70px' }}
              >
                <path
                  d="M52 72 V44 C52 22 108 22 108 44 V72"
                  stroke="url(#mysteryGoldPadlock)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  fill="none"
                />
              </motion.g>

              {/* Heart Lock Body */}
              <path
                d="M80 156 L30 105 C10 83 14 48 42 42 C58 39 71 49 80 65 C89 49 102 39 118 42 C146 48 150 83 130 105 Z"
                fill="url(#mysteryGoldPadlock)"
                stroke="#FFF6D6"
                strokeWidth={2 + progressRatio * 1.4}
                filter="url(#mysteryLockAura)"
              />

              {/* Keyhole */}
              <circle cx="80" cy="92" r="11" fill="#4A2945" />
              <path d="M74 98 L86 98 L89 124 L71 124 Z" fill="#4A2945" />

              {/* Specular gleam */}
              <ellipse cx="48" cy="68" rx="14" ry="7" fill="#FFFDF2" opacity={0.35 + progressRatio * 0.25} transform="rotate(-30 48 68)" />
            </svg>
          </motion.div>
        </div>

        {/* Four Progressive Golden Digit Slots */}
        <div
          className="mt-2 flex items-center justify-center gap-3 sm:gap-4"
          role="group"
          aria-label={`Combination lock: ${revealedCount} of ${totalQuestions} digits revealed`}
        >
          {LOCK_QUESTIONS.map((q, idx) => {
            const isRevealed = idx < revealedCount;
            const isJustNow = idx === justRevealedSlot;
            const isCurrent = idx === questionIndex && !unlocked;

            return (
              <div key={q.id} className="relative">
                {/* Tiny golden sparkle burst on newly revealed slot */}
                {isJustNow && !prefersReduced && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-1/2 z-20"
                  >
                    {sparkBurst.map((s) => (
                      <motion.span
                        key={s.id}
                        initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                        animate={{ x: s.x, y: s.y, scale: 0, opacity: 0 }}
                        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                    ))}
                  </div>
                )}

                <div
                  className={`relative flex h-16 w-14 items-center justify-center overflow-hidden rounded-2xl border-2 font-display text-3xl font-bold transition-all duration-300 game-counter sm:h-[72px] sm:w-16 ${
                    unlocked
                      ? 'border-[#FFE8A3] bg-[#FFE8A3]/30 text-[#FFFBE8] shadow-[0_0_28px_rgba(232,199,122,0.72)]'
                      : isRevealed
                      ? 'border-[#F2D27C] bg-[#E8C77A]/22 text-[#FFF7DA] shadow-[0_0_18px_rgba(232,199,122,0.42)]'
                      : isCurrent
                      ? 'border-[#E8C77A]/80 bg-white/12 text-[#DCD0FF]/60'
                      : 'border-white/20 bg-white/6 text-[#DCD0FF]/40'
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {isRevealed ? (
                      <motion.span
                        key={`digit-${q.id}`}
                        initial={prefersReduced ? { opacity: 0 } : { y: 24, opacity: 0, scale: 0.8 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                      >
                        {q.digit}
                      </motion.span>
                    ) : (
                      <motion.span
                        key={`empty-${q.id}`}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.16 }}
                        aria-hidden="true"
                      >
                        _
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>

        {/* Short helper line under slots */}
        {!unlocked && (
          <p className="mt-3 text-xs text-[#DCD0FF]/80">
            {LOCK_COPY.leadIn}
          </p>
        )}

        {/* Question Card OR Unlocked Storybook Reveal */}
        <AnimatePresence mode="wait">
          {!unlocked ? (
            <motion.form
              key={`question-${currentQuestion.id}`}
              onSubmit={handleSubmit}
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
              animate={
                shaking && !prefersReduced
                  ? { opacity: 1, y: 0, scale: 1, x: [-8, 8, -6, 6, -2, 2, 0] }
                  : { opacity: 1, y: 0, scale: 1, x: 0 }
              }
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.98 }}
              transition={{ duration: shaking ? 0.38 : 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 w-full max-w-lg rounded-3xl border border-[#E8C77A]/40 bg-[#FFF8F0]/95 p-6 text-[#3E2A3F] shadow-[0_24px_60px_-20px_rgba(18,6,20,0.65)] sm:p-8"
            >
              {/* Quiet unboxed question counter */}
              <div className="mb-3 flex items-center justify-center gap-2 text-xs font-semibold text-[#8C5E74]">
                <span>Question {questionIndex + 1} of {totalQuestions}</span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.title}</span>
              </div>

              {currentQuestion.lead && (
                <p className="font-handwritten mb-1 text-[1.55rem] text-[#9A5B7A]">
                  {currentQuestion.lead}
                </p>
              )}

              <h2 className="font-display text-xl font-semibold leading-snug text-[#3E2A3F] sm:text-2xl">
                {currentQuestion.prompt}
              </h2>

              {/* Answer Input */}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <input
                  ref={inputRef}
                  type="text"
                  inputMode={currentQuestion.inputMode}
                  autoComplete="off"
                  value={answer}
                  disabled={advancing}
                  onChange={(e) => {
                    setAnswer(e.target.value);
                    if (feedback?.kind === 'error') setFeedback(null);
                  }}
                  placeholder={currentQuestion.placeholder}
                  aria-label={currentQuestion.prompt}
                  className="w-full rounded-full border-2 border-[#EFA9C3]/65 bg-white px-5 py-3 text-center text-base font-bold text-[#3E2A3F] placeholder-[#A68AA6] shadow-inner transition-colors focus:border-[#B34D70] focus:outline-none focus:ring-2 focus:ring-[#F8C8DC] disabled:opacity-60 sm:text-left"
                />

                <button
                  type="submit"
                  disabled={advancing}
                  className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#563B57] px-7 py-3 text-sm font-bold text-[#FFF8ED] shadow-md transition-transform duration-150 hover:scale-[1.03] hover:bg-[#6A4A6B] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                >
                  {LOCK_COPY.submitButton}
                </button>
              </div>

              {/* Feedback Message */}
              <div className="mt-4 min-h-[26px]">
                {feedback?.kind === 'error' && (
                  <p className="text-sm font-bold text-[#B34D70]" role="alert">
                    {feedback.text}
                  </p>
                )}
                {feedback?.kind === 'correct' && (
                  <p className="inline-flex items-center justify-center gap-1.5 text-sm font-bold text-[#7B5279]">
                    <Check className="h-4 w-4 text-[#B88B3A]" />
                    <span>{feedback.text}</span>
                  </p>
                )}
              </div>

              {/* Hint Toggle */}
              <div className="mt-2 border-t border-[#563B57]/10 pt-3">
                {!showHint ? (
                  <button
                    type="button"
                    onClick={() => {
                      playSfx.playClick();
                      setShowHint(true);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C5E74] underline decoration-dotted underline-offset-4 hover:text-[#563B57] cursor-pointer"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>{LOCK_COPY.hintButton}</span>
                  </button>
                ) : (
                  <motion.p
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="font-handwritten text-[1.4rem] leading-snug text-[#755877]"
                  >
                    Hint: {currentQuestion.hint}
                  </motion.p>
                )}
              </div>
            </motion.form>
          ) : (
            <motion.div
              key="unlocked-card"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 w-full max-w-md rounded-3xl border border-[#FFE8A3]/55 bg-[#2A1830]/82 p-7 text-center text-[#FFF8ED] shadow-[0_24px_60px_-15px_rgba(232,199,122,0.35)] backdrop-blur-md"
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#E8C77A]/25 text-[#FFE8A3]">
                {openingBook ? (
                  <BookOpen className="h-6 w-6" />
                ) : (
                  <Sparkles className="h-6 w-6" />
                )}
              </div>

              <h2 className="font-display text-2xl font-semibold text-[#FFF8DE]">
                {LOCK_COPY.unlockedHeadline}
              </h2>
              <p className="font-handwritten mt-2 text-[1.7rem] text-[#F8E7FF]">
                {LOCK_COPY.unlockedSubtext}
              </p>

              <button
                type="button"
                onClick={() => {
                  playSfx.playPageTurn();
                  onNext();
                }}
                className="mt-5 inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#E8C77A] px-8 py-3 text-sm font-bold text-[#3A2136] shadow-lg transition-transform hover:scale-[1.03] hover:bg-[#F3D898] cursor-pointer"
              >
                Open Your Letter ♡
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

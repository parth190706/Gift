import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import { useMemo } from 'react';

interface MessageRevealProps {
  headline: string;
  paragraphs: string[];
  accentNote?: string;
  ctaLabel: string;
  onCta: () => void;
  onReplay?: () => void;
  replayLabel?: string;
  darkSurface?: boolean;
  showConfetti?: boolean;
}

const CONFETTI_COLORS = ['#F8C8DC', '#DCD0FF', '#E8C77A', '#EFA9C3', '#FFD9C0', '#FFF8ED'];

export function MessageReveal({
  headline,
  paragraphs,
  accentNote,
  ctaLabel,
  onCta,
  onReplay,
  replayLabel = 'Play Again',
  darkSurface = false,
  showConfetti = true,
}: MessageRevealProps) {
  const prefersReduced = useReducedMotion();

  const confetti = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * Math.PI * 2;
      const dist = 90 + (i % 4) * 48;
      return {
        id: i,
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist - 40,
        rot: (i % 2 === 0 ? 1 : -1) * (180 + i * 24),
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: i % 3 === 0 ? 10 : 7,
        isRound: i % 2 === 0,
      };
    });
  }, []);

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={`relative mx-auto mt-6 w-full max-w-xl overflow-visible rounded-3xl p-7 text-center sm:p-9 ${
        darkSurface
          ? 'bg-[#2C1F3B]/92 text-[#FFF8ED] border border-[#E8C77A]/40 shadow-[0_24px_60px_-20px_rgba(12,6,22,0.75)]'
          : 'paper-card text-[#3E2A3F]'
      }`}
    >
      {/* Burst confetti */}
      {showConfetti && !prefersReduced && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/3 flex justify-center overflow-visible">
          {confetti.map((piece) => (
            <span
              key={piece.id}
              className="absolute block"
              style={{
                width: `${piece.size}px`,
                height: `${piece.isRound ? piece.size : piece.size * 1.4}px`,
                borderRadius: piece.isRound ? '999px' : '2px',
                backgroundColor: piece.color,
                ['--tx' as string]: `${piece.tx}px`,
                ['--ty' as string]: `${piece.ty}px`,
                ['--rot' as string]: `${piece.rot}deg`,
                animation: 'confetti-fall 1.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
              }}
            />
          ))}
        </div>
      )}

      {/* Gold wax-like ornament */}
      <div className="mb-4 flex justify-center">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-full ${
            darkSurface
              ? 'bg-[#E8C77A]/20 text-[#FFE8A3]'
              : 'bg-[#F8C8DC]/60 text-[#A84E73]'
          }`}
        >
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      {accentNote && (
        <p
          className={`mb-2 text-xs font-semibold tracking-[0.1em] ${
            darkSurface ? 'text-[#E8C77A]' : 'text-[#A66A82]'
          }`}
        >
          {accentNote}
        </p>
      )}

      <h2
        className={`font-display text-2xl font-semibold leading-snug sm:text-[1.7rem] ${
          darkSurface ? 'text-[#FFF8ED]' : 'text-[#3E2A3F]'
        }`}
      >
        {headline}
      </h2>

      <div className="mt-4 space-y-3">
        {paragraphs.map((line, i) => (
          <p
            key={i}
            className={`font-handwritten text-[1.65rem] leading-[1.35] sm:text-[1.9rem] ${
              darkSurface ? 'text-[#F5E8FF]' : 'text-[#563B57]'
            }`}
          >
            {line}
          </p>
        ))}
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onCta}
          className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-7 py-3 text-sm font-bold shadow-md transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${
            darkSurface
              ? 'bg-[#E8C77A] text-[#35203A] hover:bg-[#F3D898] focus-visible:ring-[#FFF8ED]'
              : 'bg-[#563B57] text-[#FFF8ED] hover:bg-[#6A4A6B] focus-visible:ring-[#EFA9C3]'
          }`}
        >
          {ctaLabel}
        </button>

        {onReplay && (
          <button
            type="button"
            onClick={onReplay}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
              darkSurface
                ? 'text-[#DCD0FF]/85 hover:bg-white/10 hover:text-[#FFF8ED]'
                : 'text-[#563B57]/75 hover:bg-[#563B57]/8 hover:text-[#3E2A3F]'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{replayLabel}</span>
          </button>
        )}
      </div>
    </motion.div>
  );
}

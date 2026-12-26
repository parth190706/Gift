import { motion, useReducedMotion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useMemo } from 'react';

interface EnvelopeProps {
  isOpen: boolean;
  onOpen: () => void;
  salutation: string;
  lines: string[];
  buttonLabel: string;
  signature: string;
}

/**
 * Interactive cream-and-blush wax-sealed envelope for the Prologue.
 */
export function Envelope({
  isOpen,
  onOpen,
  salutation,
  lines,
  buttonLabel,
  signature,
}: EnvelopeProps) {
  const prefersReduced = useReducedMotion();

  const bursts = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const angle = -Math.PI + (i / 13) * Math.PI;
        const dist = 110 + (i % 3) * 38;
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 50,
          scale: 0.65 + (i % 3) * 0.25,
          color: i % 2 === 0 ? '#EFA9C3' : '#E8C77A',
        };
      }),
    []
  );

  return (
    <div className="relative flex w-full max-w-md flex-col items-center">
      {/* Soft glowing halo behind the envelope */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F8C8DC]/45 blur-3xl"
      />

      {/* Burst sparkles & hearts on open */}
      {isOpen && !prefersReduced && (
        <div aria-hidden="true" className="pointer-events-none absolute top-1/3 left-1/2 z-30">
          {bursts.map((b) => (
            <motion.div
              key={b.id}
              initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
              animate={{ x: b.x, y: b.y, opacity: 0, scale: b.scale }}
              transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
              className="absolute"
            >
              <Heart className="h-4 w-4 fill-current" style={{ color: b.color }} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Envelope Assembly */}
      <div
        className={`relative w-full max-w-[360px] sm:max-w-[400px] ${
          !isOpen && !prefersReduced ? 'animate-gentle-float' : ''
        }`}
        style={{ perspective: '1000px' }}
      >
        <div className="relative h-[240px] w-full rounded-2xl bg-[#F4D9E3] shadow-[0_24px_55px_-18px_rgba(86,59,87,0.28)] sm:h-[260px]">
          {/* Envelope interior back */}
          <div
            className="absolute inset-0 rounded-2xl"
            style={{
              background:
                'linear-gradient(180deg, #E8C5D4 0%, #F5DDE6 55%, #FFF2E8 100%)',
            }}
          />

          {/* Letter rising inside */}
          <motion.div
            initial={false}
            animate={{
              y: isOpen ? -115 : 10,
              scale: isOpen ? 1.03 : 0.94,
              opacity: isOpen ? 1 : 0.95,
            }}
            transition={{ duration: 0.65, delay: isOpen ? 0.22 : 0, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute inset-x-4 top-3 flex min-h-[210px] flex-col items-center justify-center rounded-xl border border-[#E8C77A]/45 bg-[#FFFBF2] px-6 py-5 text-center shadow-[0_12px_30px_-10px_rgba(86,59,87,0.18)] ${
              isOpen ? 'z-20' : 'z-10'
            }`}
          >
            <p className="font-handwritten text-[1.95rem] font-semibold leading-tight text-[#563B57]">
              {salutation}
            </p>
            <div className="mt-2.5 space-y-1 text-[0.95rem] leading-relaxed text-[#6B4E6C]">
              {lines.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>
            <p className="mt-3 font-handwritten text-xl text-[#A66A82]">— {signature}</p>
          </motion.div>

          {/* Left & Right envelope side folds */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-2xl"
            style={{ opacity: isOpen ? 0.35 : 1, transition: 'opacity 0.45s ease' }}
          >
            <svg viewBox="0 0 400 260" preserveAspectRatio="none" className="h-full w-full">
              <polygon points="0,0 200,138 0,260" fill="#FBE5EC" />
              <polygon points="400,0 200,138 400,260" fill="#F7D8E4" />
              <polygon points="0,260 200,126 400,260" fill="#FFF1E7" />
              <line x1="0" y1="260" x2="200" y2="126" stroke="#E8C77A" strokeWidth="1" opacity="0.4" />
              <line x1="400" y1="260" x2="200" y2="126" stroke="#E8C77A" strokeWidth="1" opacity="0.4" />
            </svg>
          </div>

          {/* Top flap (flips open!) */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{ rotateX: isOpen ? 180 : 0 }}
            transition={{ duration: 0.55, ease: [0.25, 0.9, 0.35, 1] }}
            style={{
              transformOrigin: 'top center',
              transformStyle: 'preserve-3d',
            }}
            className={`pointer-events-none absolute inset-x-0 top-0 h-[145px] ${
              isOpen ? 'z-0' : 'z-30'
            }`}
          >
            <svg viewBox="0 0 400 145" preserveAspectRatio="none" className="h-full w-full drop-shadow-sm">
              <path
                d="M 8 0 L 392 0 Q 400 0 396 8 L 208 134 Q 200 140 192 134 L 4 8 Q 0 0 8 0 Z"
                fill="#FCECF1"
                stroke="rgba(232,199,122,0.5)"
                strokeWidth="1.5"
              />
            </svg>
          </motion.div>

          {/* Interactive heart-shaped wax seal */}
          {!isOpen && (
            <motion.button
              type="button"
              onClick={onOpen}
              whileHover={prefersReduced ? undefined : { scale: 1.09 }}
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              aria-label="Break wax seal and open envelope"
              className="wax-seal-btn absolute top-[112px] left-1/2 z-40 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[#FFF8ED] transition-shadow focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E8C77A] cursor-pointer sm:top-[122px]"
            >
              <Heart className="h-7 w-7 fill-[#FFF8ED] drop-shadow-sm" />
            </motion.button>
          )}
        </div>
      </div>

      {/* Primary Action Button under envelope */}
      {!isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-8 text-center"
        >
          <p className="font-handwritten mb-2 text-2xl text-[#6B4E6C]">{salutation}</p>
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#563B57] px-8 py-3.5 text-[0.95rem] font-bold text-[#FFF8ED] shadow-[0_14px_30px_-10px_rgba(86,59,87,0.45)] transition-transform duration-150 hover:scale-[1.03] hover:bg-[#6B4B6C] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C77A] cursor-pointer"
          >
            {buttonLabel}
          </button>
        </motion.div>
      )}
    </div>
  );
}

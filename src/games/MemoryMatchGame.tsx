import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Star } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { SoundApi } from '../hooks/useSound';

interface MemoryMatchGameProps {
  sound: SoundApi;
  onWin: (stats: { moves: number; seconds: number; stars: number }) => void;
}

type CardIconId =
  | 'strawberry'
  | 'moon'
  | 'butterfly'
  | 'teddy'
  | 'cherry'
  | 'heart'
  | 'shooting-star'
  | 'ice-cream';

interface CardData {
  uid: number;
  icon: CardIconId;
  label: string;
  matched: boolean;
}

const PAIRS: { icon: CardIconId; label: string }[] = [
  { icon: 'strawberry', label: 'Strawberry' },
  { icon: 'moon', label: 'Moon' },
  { icon: 'butterfly', label: 'Butterfly' },
  { icon: 'teddy', label: 'Teddy Bear' },
  { icon: 'cherry', label: 'Cherry' },
  { icon: 'heart', label: 'Heart' },
  { icon: 'shooting-star', label: 'Shooting Star' },
  { icon: 'ice-cream', label: 'Ice Cream' },
];

function createShuffledDeck(): CardData[] {
  const doubled = [...PAIRS, ...PAIRS].map((p, idx) => ({
    uid: idx + 1,
    icon: p.icon,
    label: p.label,
    matched: false,
  }));
  // Fisher–Yates shuffle
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

function CardArtwork({ icon }: { icon: CardIconId }) {
  switch (icon) {
    case 'strawberry':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
          <path d="M18 24 C16 38 26 52 32 54 C38 52 48 38 46 24 C45 18 19 18 18 24 Z" fill="#F0809C" />
          <path d="M22 20 Q32 25 42 20 Q36 14 32 18 Q28 14 22 20 Z" fill="#8BC49A" />
          <path d="M32 18 Q32 12 36 10" stroke="#6B9E78" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          {[[26, 30], [38, 30], [32, 36], [27, 42], [37, 42]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.6" fill="#FFF6DC" />
          ))}
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
          <path
            d="M39 14 A19 19 0 1 0 50 41 A15 15 0 1 1 39 14 Z"
            fill="#E8C77A"
            stroke="#C79E46"
            strokeWidth="1.4"
          />
          <circle cx="44" cy="24" r="2.2" fill="#FFF6C8" />
          <circle cx="50" cy="31" r="1.6" fill="#F8C8DC" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
          <ellipse cx="22" cy="26" rx="12" ry="10" fill="#DCD0FF" transform="rotate(-18 22 26)" />
          <ellipse cx="42" cy="26" rx="12" ry="10" fill="#F8C8DC" transform="rotate(18 42 26)" />
          <ellipse cx="24" cy="40" rx="8" ry="7" fill="#F8C8DC" />
          <ellipse cx="40" cy="40" rx="8" ry="7" fill="#DCD0FF" />
          <rect x="30" y="18" width="4" height="28" rx="2" fill="#563B57" />
          <path d="M31 19 Q26 12 22 14" stroke="#563B57" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M33 19 Q38 12 42 14" stroke="#563B57" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'teddy':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
          <circle cx="20" cy="21" r="8" fill="#CFA17D" />
          <circle cx="44" cy="21" r="8" fill="#CFA17D" />
          <circle cx="20" cy="21" r="4" fill="#F2CFC1" />
          <circle cx="44" cy="21" r="4" fill="#F2CFC1" />
          <circle cx="32" cy="34" r="16" fill="#D9AE8B" />
          <ellipse cx="32" cy="39" rx="7.5" ry="6" fill="#FFF3E6" />
          <circle cx="26" cy="31" r="2.2" fill="#563B57" />
          <circle cx="38" cy="31" r="2.2" fill="#563B57" />
          <ellipse cx="32" cy="37" rx="2.6" ry="1.8" fill="#6E473B" />
          <path d="M29 41 Q32 43.5 35 41" stroke="#6E473B" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'cherry':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
          <path d="M23 36 Q28 18 38 14" stroke="#76A87E" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M41 39 Q40 22 38 14" stroke="#76A87E" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <ellipse cx="32" cy="14" rx="7" ry="4" fill="#90C798" transform="rotate(-18 32 14)" />
          <circle cx="22" cy="42" r="9.5" fill="#E36E92" />
          <circle cx="41" cy="44" r="9.5" fill="#D45B82" />
          <circle cx="19" cy="39" r="2.2" fill="#FFE8F0" opacity="0.7" />
          <circle cx="38" cy="41" r="2.2" fill="#FFE8F0" opacity="0.7" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
          <path
            d="M32 52 L14 33 C7 25 8 13 18 11 C24 10 29 14 32 20 C35 14 40 10 46 11 C56 13 57 25 50 33 Z"
            fill="#EFA9C3"
            stroke="#C97395"
            strokeWidth="1.5"
          />
          <ellipse cx="22" cy="21" rx="4" ry="2.2" fill="#FFF8ED" opacity="0.65" transform="rotate(-28 22 21)" />
        </svg>
      );
    case 'shooting-star':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
          <path d="M10 48 Q26 36 42 26" stroke="#E8C77A" strokeWidth="4" strokeLinecap="round" opacity="0.55" fill="none" />
          <path d="M16 52 Q30 42 44 32" stroke="#DCD0FF" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" fill="none" />
          <path
            d="M44 12 L47 21 L56 21 L49 27 L51 36 L44 31 L37 36 L39 27 L32 21 L41 21 Z"
            fill="#F4D37B"
            stroke="#C79E46"
            strokeWidth="1.3"
          />
        </svg>
      );
    case 'ice-cream':
      return (
        <svg viewBox="0 0 64 64" className="h-11 w-11 sm:h-12 sm:w-12" aria-hidden="true">
          <polygon points="22,33 42,33 32,56" fill="#E8BE82" />
          <circle cx="25" cy="28" r="8.5" fill="#F8B4CB" />
          <circle cx="39" cy="28" r="8.5" fill="#DCD0FF" />
          <circle cx="32" cy="20" r="9.5" fill="#FFF1D6" />
          <circle cx="32" cy="11" r="3" fill="#E06088" />
        </svg>
      );
  }
}

export function MemoryMatchGame({ sound, onWin }: MemoryMatchGameProps) {
  const prefersReduced = useReducedMotion();
  const [deck, setDeck] = useState<CardData[]>(() => createShuffledDeck());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [checking, setChecking] = useState(false);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [won, setWon] = useState(false);

  const matchedCount = deck.filter((c) => c.matched).length / 2;

  useEffect(() => {
    if (!started || won) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [started, won]);

  const resetGame = useCallback(() => {
    sound.playClick();
    setDeck(createShuffledDeck());
    setFlipped([]);
    setChecking(false);
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    setWon(false);
  }, [sound]);

  const handleFlip = (index: number) => {
    if (checking || won) return;
    const card = deck[index];
    if (!card || card.matched || flipped.includes(index)) return;

    if (!started) setStarted(true);
    sound.playClick();

    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setChecking(true);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      const [aIdx, bIdx] = nextFlipped;
      const a = deck[aIdx];
      const b = deck[bIdx];

      if (a.icon === b.icon) {
        window.setTimeout(() => {
          setDeck((prev) => {
            const updated = prev.map((c, i) =>
              i === aIdx || i === bIdx ? { ...c, matched: true } : c
            );
            const allMatched = updated.every((c) => c.matched);
            if (allMatched) {
              setWon(true);
              sound.playWin();
              const stars = nextMoves <= 14 ? 3 : nextMoves <= 20 ? 2 : 1;
              window.setTimeout(() => onWin({ moves: nextMoves, seconds, stars }), 950);
            } else {
              sound.playHeartHit();
            }
            return updated;
          });
          setFlipped([]);
          setChecking(false);
        }, 380);
      } else {
        window.setTimeout(() => {
          sound.playError();
          setFlipped([]);
          setChecking(false);
        }, 760);
      }
    }
  };

  const starRating = moves <= 14 ? 3 : moves <= 20 ? 2 : 1;

  return (
    <div className="mx-auto w-full max-w-xl">
      {/* Unboxed HUD */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1 text-sm font-semibold text-[#563B57] game-counter">
        <div className="flex items-center gap-2">
          <span>Matches: {matchedCount} / {PAIRS.length}</span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <span>Moves: {moves}</span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <span>Time: {seconds}s</span>
        </div>

        <button
          type="button"
          onClick={resetGame}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold text-[#563B57] hover:bg-[#563B57]/10 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Restart</span>
        </button>
      </div>

      {/* 4×4 Card Grid */}
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5" style={{ perspective: '900px' }}>
        {deck.map((card, idx) => {
          const isRevealed = card.matched || flipped.includes(idx);

          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(idx)}
              disabled={card.matched}
              aria-label={isRevealed ? card.label : `Flip card ${idx + 1}`}
              className="group relative aspect-[3/4] w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C77A] rounded-2xl cursor-pointer disabled:cursor-default"
            >
              <motion.div
                initial={false}
                animate={{ rotateY: isRevealed ? 180 : 0 }}
                transition={{ duration: prefersReduced ? 0.1 : 0.36, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative h-full w-full"
              >
                {/* Card Back (pastel pink/lavender with golden trim) */}
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-[#E8C77A]/70 bg-gradient-to-br from-[#F8C8DC] via-[#EADBF8] to-[#DCD0FF] shadow-[0_10px_22px_-12px_rgba(86,59,87,0.3)] transition-transform duration-150 group-hover:scale-[1.03]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8C77A]/80 bg-[#FFF8ED]/55">
                    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-[#C97B9A]" aria-hidden="true">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </div>
                </div>

                {/* Card Front (cream stationery with SVG art) */}
                <div
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                  className={`absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-2xl border-2 bg-[#FFFBF3] p-1.5 transition-shadow duration-300 ${
                    card.matched
                      ? 'border-[#E8C77A] shadow-[0_0_24px_rgba(232,199,122,0.58)]'
                      : 'border-[#EFA9C3]/70 shadow-[0_10px_22px_-12px_rgba(86,59,87,0.22)]'
                  }`}
                >
                  <CardArtwork icon={card.icon} />
                  <span className="hidden text-[10px] font-bold text-[#755877] sm:block">
                    {card.label}
                  </span>
                </div>
              </motion.div>
            </button>
          );
        })}
      </div>

      {/* Tiny inline bonus stars readout on win */}
      {won && (
        <div className="mt-4 flex items-center justify-center gap-1.5 text-xs font-bold text-[#B88B3A]">
          {Array.from({ length: 3 }, (_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 ${i < starRating ? 'fill-[#E8C77A] text-[#C99B3D]' : 'text-[#D6C6B8]'}`}
            />
          ))}
          <span className="ml-1">Memory bonus</span>
        </div>
      )}

      <p className="mt-3 text-center text-xs text-[#755877]">
        Flip two cards at a time to match all 8 cozy pairs. Fewer moves earn more golden stars!
      </p>
    </div>
  );
}

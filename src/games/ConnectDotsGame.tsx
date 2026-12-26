import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useCallback, useRef, useState, type PointerEvent } from 'react';
import type { SoundApi } from '../hooks/useSound';

interface ConnectDotsGameProps {
  sound: SoundApi;
  onWin: () => void;
}

interface StarPoint {
  num: number;
  x: number;
  y: number;
}

// 14 graceful points plotted around a balanced heart shape inside 640×500 SVG
const HEART_STARS: StarPoint[] = [
  { num: 1, x: 320, y: 158 },
  { num: 2, x: 374, y: 100 },
  { num: 3, x: 446, y: 92 },
  { num: 4, x: 500, y: 136 },
  { num: 5, x: 504, y: 210 },
  { num: 6, x: 460, y: 282 },
  { num: 7, x: 394, y: 352 },
  { num: 8, x: 320, y: 416 },
  { num: 9, x: 246, y: 352 },
  { num: 10, x: 180, y: 282 },
  { num: 11, x: 136, y: 210 },
  { num: 12, x: 140, y: 136 },
  { num: 13, x: 194, y: 92 },
  { num: 14, x: 266, y: 100 },
];

const TOTAL_STARS = HEART_STARS.length;
const HIT_RADIUS = 30;

export function ConnectDotsGame({ sound, onWin }: ConnectDotsGameProps) {
  const prefersReduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [connectedCount, setConnectedCount] = useState(1); // Star 1 starts lit as the gentle anchor
  const [completed, setCompleted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [cursorPt, setCursorPt] = useState<{ x: number; y: number } | null>(null);
  const [wrongStarNum, setWrongStarNum] = useState<number | null>(null);
  const [hintText, setHintText] = useState<string>('Connect star 1 to star 2, then keep tracing the heart.');

  const getSvgCoords = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 640,
      y: ((clientY - rect.top) / rect.height) * 500,
    };
  }, []);

  const triggerWrongFeedback = useCallback(
    (num: number, expected: number) => {
      sound.playError();
      setWrongStarNum(num);
      setHintText(`Not quite yet — try star #${expected} next!`);
      window.setTimeout(() => setWrongStarNum((cur) => (cur === num ? null : cur)), 550);
    },
    [sound]
  );

  const tryConnectStar = useCallback(
    (star: StarPoint) => {
      if (completed) return;
      const expected = connectedCount + 1;

      if (star.num === expected) {
        sound.playStarConnect(star.num - 1);
        setConnectedCount(star.num);
        setHintText(
          star.num === TOTAL_STARS
            ? 'Every star is aligned...'
            : `Lovely! Now connect to star #${star.num + 1}.`
        );

        if (star.num === TOTAL_STARS) {
          setCompleted(true);
          setIsDragging(false);
          setCursorPt(null);
          sound.playWin();
          window.setTimeout(() => onWin(), 1100);
        }
      } else if (star.num > connectedCount) {
        triggerWrongFeedback(star.num, expected);
      }
    },
    [completed, connectedCount, onWin, sound, triggerWrongFeedback]
  );

  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if (completed) return;
    const pt = getSvgCoords(e.clientX, e.clientY);
    if (!pt) return;

    const lastStar = HEART_STARS[connectedCount - 1];
    // Allow starting drag from the last connected star OR clicking directly on the next star
    const hitNext = HEART_STARS[connectedCount];
    if (hitNext && Math.hypot(pt.x - hitNext.x, pt.y - hitNext.y) <= HIT_RADIUS) {
      tryConnectStar(hitNext);
      setIsDragging(true);
      setCursorPt(pt);
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    if (Math.hypot(pt.x - lastStar.x, pt.y - lastStar.y) <= HIT_RADIUS + 8) {
      setIsDragging(true);
      setCursorPt(pt);
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    // Check if tapping a wrong star
    const tapped = HEART_STARS.find(
      (s) => s.num > connectedCount && Math.hypot(pt.x - s.x, pt.y - s.y) <= HIT_RADIUS
    );
    if (tapped) {
      triggerWrongFeedback(tapped.num, connectedCount + 1);
    }
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!isDragging || completed) return;
    const pt = getSvgCoords(e.clientX, e.clientY);
    if (!pt) return;
    setCursorPt(pt);

    const nextStar = HEART_STARS[connectedCount];
    if (nextStar && Math.hypot(pt.x - nextStar.x, pt.y - nextStar.y) <= HIT_RADIUS) {
      tryConnectStar(nextStar);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setCursorPt(null);
  };

  const resetPuzzle = () => {
    sound.playClick();
    setConnectedCount(1);
    setCompleted(false);
    setIsDragging(false);
    setCursorPt(null);
    setWrongStarNum(null);
    setHintText('Connect star 1 to star 2, then keep tracing the heart.');
  };

  const connectedPath = HEART_STARS.slice(0, connectedCount)
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${s.x} ${s.y}`)
    .join(' ') + (completed ? ' Z' : '');

  const lastConnected = HEART_STARS[connectedCount - 1];

  return (
    <div className="mx-auto w-full max-w-2xl">
      {/* Unboxed HUD */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1 text-sm font-semibold text-[#F4ECFF] game-counter">
        <div className="flex items-center gap-2">
          <span>Stars connected: {connectedCount} / {TOTAL_STARS}</span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <span className="text-[#E8C77A]">{completed ? 'Constellation complete' : 'Heart constellation'}</span>
        </div>

        <button
          type="button"
          onClick={resetPuzzle}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold text-[#DCD0FF] hover:bg-white/10 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Night Sky Interactive SVG Frame */}
      <div
        className={`relative overflow-hidden rounded-3xl border transition-all duration-700 ${
          completed
            ? 'border-[#E8C77A]/70 bg-[#2E1E42]/65 shadow-[0_0_70px_-10px_rgba(232,199,122,0.45)]'
            : 'border-[#DCD0FF]/25 bg-[#231833]/58 shadow-[0_24px_55px_-20px_rgba(10,5,20,0.65)]'
        }`}
      >
        <svg
          ref={svgRef}
          viewBox="0 0 640 500"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="game-surface block aspect-[640/500] w-full touch-none cursor-pointer"
          role="img"
          aria-label="Connect the numbered stars in sequence to form a heart constellation"
        >
          <defs>
            <filter id="starGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="constellationLine" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF2B8" />
              <stop offset="50%" stopColor="#F8C8DC" />
              <stop offset="100%" stopColor="#E8C77A" />
            </linearGradient>
            <radialGradient id="heartFill" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#F8C8DC" stopOpacity="0.34" />
              <stop offset="65%" stopColor="#E8C77A" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#2E1E42" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft faint guide dots in the distance */}
          {[
            [68, 74], [112, 398], [552, 82], [584, 344], [296, 52],
            [520, 428], [76, 250], [568, 206], [218, 434], [430, 438],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 === 0 ? 1.8 : 1.3} fill="#FFF8ED" opacity="0.38" />
          ))}

          {/* Luminous fill when completed */}
          {completed && (
            <motion.path
              d={connectedPath}
              fill="url(#heartFill)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9 }}
            />
          )}

          {/* Connected glowing constellation lines */}
          {connectedCount > 1 && (
            <motion.path
              d={connectedPath}
              fill="none"
              stroke="url(#constellationLine)"
              strokeWidth={completed ? 3.8 : 2.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#starGlow)"
              initial={{ pathLength: 0.85, opacity: 0.8 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.35 }}
            />
          )}

          {/* Active elastic dragging line */}
          {isDragging && cursorPt && !completed && (
            <line
              x1={lastConnected.x}
              y1={lastConnected.y}
              x2={cursorPt.x}
              y2={cursorPt.y}
              stroke="#E8C77A"
              strokeWidth="2"
              strokeDasharray="6 6"
              opacity="0.72"
            />
          )}

          {/* Starburst celebration when complete */}
          {completed && !prefersReduced && (
            <motion.g
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1.25, opacity: [0, 0.9, 0] }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              style={{ transformOrigin: '320px 245px' }}
            >
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                return (
                  <line
                    key={i}
                    x1={320 + Math.cos(a) * 60}
                    y1={245 + Math.sin(a) * 60}
                    x2={320 + Math.cos(a) * 200}
                    y2={245 + Math.sin(a) * 200}
                    stroke="#FFF2B8"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                );
              })}
            </motion.g>
          )}

          {/* Numbered Glowing Star Nodes */}
          {HEART_STARS.map((star) => {
            const isLit = star.num <= connectedCount;
            const isNext = star.num === connectedCount + 1 && !completed;
            const isWrong = star.num === wrongStarNum;

            // Place label slightly outward from heart center (320, 235)
            const dx = star.x - 320;
            const dy = star.y - 235;
            const len = Math.hypot(dx, dy) || 1;
            const lx = star.x + (dx / len) * (star.num === 1 ? -24 : 24);
            const ly = star.y + (dy / len) * (star.num === 1 ? -20 : 22) + 4;

            return (
              <g
                key={star.num}
                style={{
                  transform: isWrong ? 'translateX(4px)' : undefined,
                  transition: 'transform 0.12s ease',
                }}
              >
                {/* Pulsing ring inviting the next star */}
                {isNext && (
                  <circle
                    cx={star.x}
                    cy={star.y}
                    r="18"
                    fill="none"
                    stroke="#E8C77A"
                    strokeWidth="1.6"
                    opacity="0.7"
                    className={prefersReduced ? '' : 'star-pulse'}
                  />
                )}

                {/* Star halo */}
                <circle
                  cx={star.x}
                  cy={star.y}
                  r={isLit ? 12 : isNext ? 9 : 7}
                  fill={isWrong ? '#F08080' : isLit ? '#E8C77A' : '#DCD0FF'}
                  opacity={isLit ? 0.35 : isNext ? 0.25 : 0.16}
                />

                {/* Core four-point / diamond star */}
                <path
                  d={`M ${star.x} ${star.y - (isLit ? 9.5 : 7)} L ${star.x + (isLit ? 3 : 2.3)} ${star.y - (isLit ? 3 : 2.3)} L ${star.x + (isLit ? 9.5 : 7)} ${star.y} L ${star.x + (isLit ? 3 : 2.3)} ${star.y + (isLit ? 3 : 2.3)} L ${star.x} ${star.y + (isLit ? 9.5 : 7)} L ${star.x - (isLit ? 3 : 2.3)} ${star.y + (isLit ? 3 : 2.3)} L ${star.x - (isLit ? 9.5 : 7)} ${star.y} L ${star.x - (isLit ? 3 : 2.3)} ${star.y - (isLit ? 3 : 2.3)} Z`}
                  fill={isWrong ? '#FFA0A0' : isLit ? '#FFF8DE' : isNext ? '#FFE8A3' : '#EAE4FF'}
                  filter={isLit ? 'url(#starGlow)' : undefined}
                />

                {/* Star number label (fade gently after completion) */}
                <text
                  x={lx}
                  y={ly}
                  textAnchor="middle"
                  fill={isLit ? '#FFE8A3' : '#DCD0FF'}
                  fontSize="13"
                  fontWeight="700"
                  opacity={completed ? 0 : 0.92}
                  style={{ transition: 'opacity 0.6s ease', pointerEvents: 'none' }}
                >
                  {star.num}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className="mt-3 text-center text-xs text-[#DCD0FF]/85">
        {hintText}
      </p>
    </div>
  );
}

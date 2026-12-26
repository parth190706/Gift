import { motion, useReducedMotion } from 'framer-motion';
import { Heart, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { WHEEL_SEGMENTS, type WheelSegment } from '../data/messages';
import type { SoundApi } from '../hooks/useSound';

interface SpinWheelGameProps {
  sound: SoundApi;
  onWin: (segment: WheelSegment) => void;
  initialWish?: string;
}

const SEGMENT_COUNT = WHEEL_SEGMENTS.length;
const SLICE_DEG = 360 / SEGMENT_COUNT; // 45°
const MAX_SPINS = 2;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export function SpinWheelGame({ sound, onWin, initialWish }: SpinWheelGameProps) {
  const prefersReduced = useReducedMotion();
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinsUsed, setSpinsUsed] = useState(initialWish ? 1 : 0);
  const [selected, setSelected] = useState<WheelSegment | null>(() =>
    initialWish ? WHEEL_SEGMENTS.find((s) => s.fullText === initialWish) ?? null : null
  );
  const [pointerTick, setPointerTick] = useState(0);

  const rafRef = useRef<number | null>(null);
  const lastSliceRef = useRef<number>(-1);
  const currentRotRef = useRef(0);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const spin = useCallback(() => {
    if (isSpinning || spinsUsed >= MAX_SPINS) return;
    sound.playClick();
    setIsSpinning(true);
    setSelected(null);

    const targetIndex = Math.floor(Math.random() * SEGMENT_COUNT);
    const chosen = WHEEL_SEGMENTS[targetIndex];

    // Segment center angle in unrotated wheel (measured clockwise from 12 o'clock)
    const sliceCenter = targetIndex * SLICE_DEG + SLICE_DEG / 2;
    const jitter = (Math.random() - 0.5) * (SLICE_DEG * 0.52);
    // Desired final modulo angle so sliceCenter ends under the top pointer (0 deg)
    const desiredMod = (360 - (sliceCenter + jitter) + 360) % 360;
    const currentMod = ((currentRotRef.current % 360) + 360) % 360;
    const deltaToTarget = (desiredMod - currentMod + 360) % 360;
    const extraSpins = prefersReduced ? 360 : 5 * 360;
    const startRot = currentRotRef.current;
    const endRot = startRot + extraSpins + deltaToTarget;
    const duration = prefersReduced ? 900 : 4200;
    const startTime = performance.now();

    lastSliceRef.current = -1;

    const animate = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Smooth cubic-bezier-like quintic ease-out for realistic deceleration
      const eased = 1 - Math.pow(1 - t, 4.2);
      const nextRot = startRot + (endRot - startRot) * eased;
      currentRotRef.current = nextRot;
      setRotation(nextRot);

      const passingSlice = Math.floor((((360 - (nextRot % 360)) % 360) + 360) % 360 / SLICE_DEG);
      if (passingSlice !== lastSliceRef.current) {
        lastSliceRef.current = passingSlice;
        setPointerTick((v) => v + 1);
        if (t < 0.96) sound.playTick();
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        setSpinsUsed((n) => n + 1);
        setSelected(chosen);
        sound.playWin();
      }
    };

    rafRef.current = requestAnimationFrame(animate);
  }, [isSpinning, prefersReduced, sound, spinsUsed]);

  const handleReset = () => {
    if (isSpinning) return;
    sound.playClick();
    setSpinsUsed(0);
    setSelected(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center">
      {/* Unboxed live status line */}
      <div className="mb-5 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-[#6B4E6C] game-counter">
        <span>Spins used: {spinsUsed} / {MAX_SPINS}</span>
        <span aria-hidden="true">·</span>
        <span>{isSpinning ? 'Choosing your wish...' : selected ? 'Wish revealed' : 'Tap the heart to spin'}</span>
      </div>

      {/* Wheel Frame */}
      <div className="relative flex items-center justify-center">
        {/* Soft radiant glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[92%] w-[92%] rounded-full bg-[#F8C8DC]/45 blur-2xl"
        />

        {/* Heart Pointer at Top */}
        <motion.div
          key={pointerTick}
          initial={prefersReduced ? false : { rotate: -14 }}
          animate={{ rotate: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          style={{ transformOrigin: 'top center' }}
          className="pointer-events-none absolute -top-3 left-1/2 z-20 -translate-x-1/2 drop-shadow-[0_4px_8px_rgba(86,59,87,0.3)]"
        >
          <svg width="46" height="48" viewBox="0 0 46 48" fill="none" aria-hidden="true">
            <path
              d="M23 45L6.5 27C1 21 1.5 11.5 8 7.2C13 3.8 19.2 5.4 23 10.6C26.8 5.4 33 3.8 38 7.2C44.5 11.5 45 21 39.5 27L23 45Z"
              fill="#D46A8E"
              stroke="#FFF8ED"
              strokeWidth="2.8"
            />
            <circle cx="15" cy="15" r="2.6" fill="#FFF8ED" opacity="0.55" />
          </svg>
        </motion.div>

        {/* SVG Spinning Wheel */}
        <div className="relative h-[310px] w-[310px] sm:h-[380px] sm:w-[380px]">
          <svg
            viewBox="0 0 400 400"
            className="h-full w-full drop-shadow-[0_22px_36px_rgba(86,59,87,0.2)]"
            role="img"
            aria-label="Wheel of eight pastel wishes"
          >
            {/* Outer gold decorative ring */}
            <circle cx="200" cy="200" r="192" fill="#FFF8ED" stroke="#E8C77A" strokeWidth="6" />
            <circle cx="200" cy="200" r="184" fill="none" stroke="#F8C8DC" strokeWidth="2.5" />

            {/* Rotating wheel group */}
            <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: '200px 200px' }}>
              {WHEEL_SEGMENTS.map((seg, i) => {
                const start = i * SLICE_DEG;
                const end = start + SLICE_DEG;
                const midAngle = start + SLICE_DEG / 2;
                const textAnchorPt = polarToCartesian(200, 200, 122, midAngle);
                // Keep text nicely readable radially pointing outward
                const rot = midAngle - 90;
                const lines = seg.shortLabel.split(' ');
                const line1 = lines.length > 2 ? lines.slice(0, 2).join(' ') : lines[0];
                const line2 = lines.length > 2 ? lines.slice(2).join(' ') : lines.slice(1).join(' ');

                return (
                  <g key={seg.id}>
                    <path
                      d={describeSlice(200, 200, 178, start, end)}
                      fill={seg.color}
                      stroke="#FFF8ED"
                      strokeWidth="2.5"
                    />
                    <g
                      transform={`translate(${textAnchorPt.x}, ${textAnchorPt.y}) rotate(${rot})`}
                      className="select-none"
                    >
                      <text
                        x="0"
                        y={line2 ? -4 : 4}
                        textAnchor="middle"
                        fill={seg.textColor}
                        fontSize="12.5"
                        fontWeight="700"
                        fontFamily="Nunito, sans-serif"
                      >
                        {line1}
                      </text>
                      {line2 && (
                        <text
                          x="0"
                          y="11"
                          textAnchor="middle"
                          fill={seg.textColor}
                          fontSize="12.5"
                          fontWeight="700"
                          fontFamily="Nunito, sans-serif"
                        >
                          {line2}
                        </text>
                      )}
                    </g>
                  </g>
                );
              })}

              {/* Golden rim dots */}
              {WHEEL_SEGMENTS.map((_, i) => {
                const dot = polarToCartesian(200, 200, 180, i * SLICE_DEG);
                return (
                  <circle
                    key={`dot-${i}`}
                    cx={dot.x}
                    cy={dot.y}
                    r="4.5"
                    fill="#E8C77A"
                    stroke="#FFF8ED"
                    strokeWidth="1.5"
                  />
                );
              })}
            </g>
          </svg>

          {/* Center Spin Button */}
          <button
            type="button"
            onClick={spin}
            disabled={isSpinning || spinsUsed >= MAX_SPINS}
            aria-label={isSpinning ? 'Wheel spinning' : 'Spin the wheel'}
            className="wax-seal-btn absolute top-1/2 left-1/2 flex h-[78px] w-[78px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-4 border-[#FFF8ED] text-[#FFF8ED] transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-75 disabled:hover:scale-100 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E8C77A] cursor-pointer sm:h-[88px] sm:w-[88px]"
          >
            <Heart className="h-5 w-5 fill-[#FFF8ED]" />
            <span className="mt-0.5 text-[11px] font-extrabold tracking-wide">
              {isSpinning ? '...' : spinsUsed >= MAX_SPINS ? 'DONE' : 'SPIN'}
            </span>
          </button>
        </div>
      </div>

      {/* Action / Selected Wish Card */}
      {!selected && (
        <div className="mt-7 flex items-center gap-3">
          <button
            type="button"
            onClick={spin}
            disabled={isSpinning || spinsUsed >= MAX_SPINS}
            className="whitespace-nowrap rounded-full bg-[#563B57] px-8 py-3 text-sm font-bold text-[#FFF8ED] shadow-md transition-transform duration-150 hover:scale-[1.03] hover:bg-[#6A4A6B] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSpinning ? 'Spinning...' : spinsUsed === 0 ? 'Spin the Wheel' : 'Spin Once More'}
          </button>
        </div>
      )}

      {selected && (
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="paper-card mt-7 w-full max-w-md rounded-2xl p-6 text-center"
        >
          <p className="text-xs font-semibold tracking-[0.12em] text-[#A66A82]">
            Your Little Wish
          </p>
          <p className="font-handwritten mt-2 text-[2rem] font-semibold leading-snug text-[#563B57]">
            “{selected.fullText}”
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                sound.playSparkle();
                onWin(selected);
              }}
              className="whitespace-nowrap rounded-full bg-[#563B57] px-6 py-2.5 text-sm font-bold text-[#FFF8ED] shadow-md transition-transform hover:scale-[1.03] hover:bg-[#6A4A6B] cursor-pointer"
            >
              Claim This Wish ♡
            </button>

            {spinsUsed < MAX_SPINS ? (
              <button
                type="button"
                onClick={spin}
                className="whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold text-[#6B4E6C] hover:bg-[#563B57]/8 cursor-pointer"
              >
                Try 2nd Spin
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold text-[#6B4E6C] hover:bg-[#563B57]/8 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Wheel</span>
              </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}

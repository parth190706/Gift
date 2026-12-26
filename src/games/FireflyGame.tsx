import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SoundApi } from '../hooks/useSound';

interface FireflyGameProps {
  sound: SoundApi;
  onWin: (score: number) => void;
}

interface Firefly {
  id: number;
  x: number; // percent 8..88
  y: number; // percent 12..78
  vx: number;
  vy: number;
  golden: boolean;
  bornAt: number;
  ttl: number;
  phase: number;
}

interface CatchBurst {
  id: number;
  x: number;
  y: number;
  golden: boolean;
}

const TARGET_COUNT = 10;
const ROUND_SECONDS = 30;

export function FireflyGame({ sound, onWin }: FireflyGameProps) {
  const prefersReduced = useReducedMotion();
  const soundRef = useRef(sound);
  soundRef.current = sound;

  const [phase, setPhase] = useState<'ready' | 'playing' | 'won' | 'timeout'>('ready');
  const [caught, setCaught] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [fireflies, setFireflies] = useState<Firefly[]>([]);
  const [bursts, setBursts] = useState<CatchBurst[]>([]);

  const nextIdRef = useRef(1);
  const caughtRef = useRef(0);
  const timeLeftRef = useRef(ROUND_SECONDS);
  const phaseRef = useRef<'ready' | 'playing' | 'won' | 'timeout'>('ready');

  const spawnFirefly = useCallback(() => {
    const golden = Math.random() < 0.22;
    const elapsed = ROUND_SECONDS - timeLeftRef.current;
    const speedFactor = 1 + elapsed * 0.015;
    const f: Firefly = {
      id: nextIdRef.current++,
      x: 10 + Math.random() * 72,
      y: 12 + Math.random() * 64,
      vx: (Math.random() - 0.5) * 14 * speedFactor,
      vy: (Math.random() - 0.5) * 11 * speedFactor,
      golden,
      bornAt: performance.now(),
      ttl: golden ? 2800 : 3800 + Math.random() * 1400,
      phase: Math.random() * Math.PI * 2,
    };
    setFireflies((prev) => (prev.length >= 7 ? prev : [...prev, f]));
  }, []);

  const startGame = useCallback(() => {
    soundRef.current.playClick();
    caughtRef.current = 0;
    timeLeftRef.current = ROUND_SECONDS;
    phaseRef.current = 'playing';
    setCaught(0);
    setTimeLeft(ROUND_SECONDS);
    setFireflies([]);
    setBursts([]);
    setPhase('playing');

    // Seed initial fireflies right away
    window.setTimeout(() => {
      spawnFirefly();
      spawnFirefly();
      spawnFirefly();
    }, 80);
  }, [spawnFirefly]);

  // Smooth firefly drifting, spawning & countdown loop
  useEffect(() => {
    if (phase !== 'playing') return;

    let rafId = 0;
    let last = performance.now();
    let spawnAcc = 0;
    let secondAcc = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;

      secondAcc += dt;
      if (secondAcc >= 1) {
        secondAcc -= 1;
        timeLeftRef.current = Math.max(0, timeLeftRef.current - 1);
        setTimeLeft(timeLeftRef.current);
        if (timeLeftRef.current <= 0 && caughtRef.current < TARGET_COUNT) {
          phaseRef.current = 'timeout';
          setPhase('timeout');
          soundRef.current.playError();
          return;
        }
      }

      spawnAcc += dt;
      const elapsed = ROUND_SECONDS - timeLeftRef.current;
      const interval = Math.max(0.55, 0.95 - elapsed * 0.012);
      if (spawnAcc >= interval) {
        spawnAcc = 0;
        spawnFirefly();
      }

      setFireflies((prev) =>
        prev
          .filter((f) => now - f.bornAt < f.ttl)
          .map((f) => {
            let nx = f.x + f.vx * dt;
            let ny = f.y + (f.vy + Math.sin(now / 420 + f.phase) * 4.2) * dt;
            let nvx = f.vx;
            let nvy = f.vy;
            if (nx < 7 || nx > 84) nvx = -nvx;
            if (ny < 10 || ny > 76) nvy = -nvy;
            nx = Math.max(7, Math.min(84, nx));
            ny = Math.max(10, Math.min(76, ny));
            return { ...f, x: nx, y: ny, vx: nvx, vy: nvy };
          })
      );

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, spawnFirefly]);

  const catchFirefly = (f: Firefly) => {
    if (phaseRef.current !== 'playing') return;
    setFireflies((prev) => prev.filter((item) => item.id !== f.id));

    const pts = f.golden ? 2 : 1;
    caughtRef.current += pts;
    setCaught(caughtRef.current);

    if (f.golden) {
      soundRef.current.playGoldenCatch();
    } else {
      soundRef.current.playStarConnect(caughtRef.current);
    }

    const burstId = nextIdRef.current++;
    setBursts((prev) => [...prev, { id: burstId, x: f.x, y: f.y, golden: f.golden }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 650);

    if (caughtRef.current >= TARGET_COUNT && phaseRef.current === 'playing') {
      phaseRef.current = 'won';
      setPhase('won');
      soundRef.current.playWin();
      window.setTimeout(() => onWin(caughtRef.current), 1150);
    }
  };

  const jarFillPct = Math.min(1, caught / TARGET_COUNT);

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Unboxed HUD */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1 text-sm font-semibold text-[#F4ECFF] game-counter">
        <div className="flex items-center gap-2">
          <span>Fireflies caught: {Math.min(caught, TARGET_COUNT)} / {TARGET_COUNT}</span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <span className={timeLeft <= 7 && phase === 'playing' ? 'text-[#FFE28A] font-extrabold' : ''}>
            Time: {timeLeft}s
          </span>
        </div>

        <button
          type="button"
          onClick={startGame}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold text-[#DCD0FF] hover:bg-white/10 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Restart</span>
        </button>
      </div>

      {/* Enchanted Garden Arena */}
      <div className="game-surface relative aspect-[16/10] min-h-[340px] w-full overflow-hidden rounded-3xl border border-[#DCD0FF]/30 bg-[#231637]/55 shadow-[0_24px_55px_-20px_rgba(12,6,24,0.75)]">
        {/* Drifting Moonbeam tint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -left-12 h-64 w-64 rounded-full bg-[#EFE5FF]/15 blur-3xl"
        />

        {/* Active Fireflies */}
        {fireflies.map((f) => (
          <motion.button
            key={f.id}
            type="button"
            onClick={() => catchFirefly(f)}
            onTouchStart={(e) => {
              e.preventDefault();
              catchFirefly(f);
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            aria-label={f.golden ? 'Catch golden firefly (+2)' : 'Catch firefly'}
            style={{
              left: `${f.x}%`,
              top: `${f.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute z-20 flex h-14 w-14 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE8A3] cursor-pointer"
          >
            {/* Outer warm glow */}
            <span
              className={`absolute rounded-full ${
                f.golden
                  ? 'h-11 w-11 bg-[#FFE082]/45 shadow-[0_0_26px_8px_rgba(255,216,104,0.6)]'
                  : 'h-9 w-9 bg-[#FFF0A8]/35 shadow-[0_0_20px_6px_rgba(248,214,120,0.45)]'
              } ${prefersReduced ? '' : 'animate-twinkle'}`}
            />
            {/* Delicate wings */}
            <span className="absolute -translate-x-2 -translate-y-1.5 h-2.5 w-4 rotate-[-28deg] rounded-full bg-white/55" />
            <span className="absolute translate-x-2 -translate-y-1.5 h-2.5 w-4 rotate-[28deg] rounded-full bg-white/55" />
            {/* Glowing body core */}
            <span
              className={`relative rounded-full ${
                f.golden
                  ? 'h-4 w-4 bg-[#FFF9DC] ring-2 ring-[#F5C954]'
                  : 'h-3.5 w-3.5 bg-[#FFF6C8]'
              }`}
            />
          </motion.button>
        ))}

        {/* Catch sparkle bursts */}
        {bursts.map((b) => (
          <motion.div
            key={b.id}
            initial={{ scale: 0.5, opacity: 1 }}
            animate={{ scale: 2.1, opacity: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="pointer-events-none absolute z-30 flex items-center justify-center"
          >
            <span className="font-bold text-sm text-[#FFF2B2] drop-shadow">
              {b.golden ? '+2' : '+1'}
            </span>
          </motion.div>
        ))}

        {/* Magical Glass Jar (bottom-right corner) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-4 bottom-3 z-10 flex flex-col items-center sm:right-6 sm:bottom-4"
        >
          <svg width="76" height="102" viewBox="0 0 76 102" fill="none">
            <defs>
              <radialGradient id="jarGlow" cx="50%" cy="62%" r="52%">
                <stop offset="0%" stopColor="#FFF5B8" stopOpacity={0.18 + jarFillPct * 0.78} />
                <stop offset="65%" stopColor="#E8C77A" stopOpacity={0.08 + jarFillPct * 0.45} />
                <stop offset="100%" stopColor="#E8C77A" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* Cork lid */}
            <rect x="20" y="6" width="36" height="12" rx="3" fill="#C9A06E" stroke="#6E4E2E" strokeWidth="1.4" />
            <rect x="16" y="16" width="44" height="7" rx="3" fill="rgba(255,248,237,0.45)" stroke="#DCD0FF" strokeWidth="1.2" />
            {/* Jar body */}
            <path
              d="M 18 23 Q 10 28 10 42 L 10 86 Q 10 96 24 96 L 52 96 Q 66 96 66 86 L 66 42 Q 66 28 58 23 Z"
              fill="url(#jarGlow)"
              stroke={phase === 'won' ? '#FFE8A3' : 'rgba(220,208,255,0.65)'}
              strokeWidth={phase === 'won' ? 2.5 : 1.8}
            />
            {/* Captured tiny glowing dots floating inside jar */}
            {Array.from({ length: Math.min(caught, 12) }, (_, i) => {
              const cx = 22 + ((i * 19) % 34);
              const cy = 84 - Math.floor(i / 2.2) * 10 - (i % 2) * 4;
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={Math.max(36, cy)}
                  r="3.2"
                  fill="#FFF6BE"
                  className={prefersReduced ? '' : 'star-pulse'}
                />
              );
            })}
            {/* Glass shine reflection */}
            <path d="M 18 38 L 18 78" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.32" />
          </svg>
        </div>

        {/* Ready Overlay */}
        {phase === 'ready' && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#231637]/68 p-6 text-center backdrop-blur-[2px]">
            <p className="font-display text-2xl font-semibold text-[#FFF8ED] sm:text-3xl">
              Fill the Magic Jar
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#DCD0FF]">
              Tap {TARGET_COUNT} glowing fireflies before they drift away. Golden ones fill your jar twice as fast!
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-6 rounded-full bg-[#E8C77A] px-8 py-3 text-sm font-bold text-[#35203A] shadow-md transition-transform hover:scale-[1.03] hover:bg-[#F3D898] cursor-pointer"
            >
              Start Catching
            </button>
          </div>
        )}

        {/* Timeout Overlay */}
        {phase === 'timeout' && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#231637]/82 p-6 text-center backdrop-blur-sm">
            <p className="font-display text-2xl font-semibold text-[#FFF8ED]">
              So close!
            </p>
            <p className="mt-1.5 text-sm text-[#DCD0FF]">
              You tucked {caught} of {TARGET_COUNT} fireflies inside the jar. Want to try again?
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-5 rounded-full bg-[#E8C77A] px-7 py-2.5 text-sm font-bold text-[#35203A] shadow-md hover:bg-[#F3D898] cursor-pointer"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      <p className="mt-3 text-center text-xs text-[#DCD0FF]/80">
        Tap or click the glowing fireflies to gather them inside the jar. Golden fireflies count as +2.
      </p>
    </div>
  );
}

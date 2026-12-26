import { RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SoundApi } from '../hooks/useSound';

interface IceCreamGameProps {
  sound: SoundApi;
  onWin: (score: number) => void;
}

const W = 800;
const H = 480;
const TARGET_SCOOPS = 15;
const ROUND_SECONDS = 30;
const BOWL_Y = 424;
const BOWL_HALF_W = 56;

type Flavor = 'strawberry' | 'vanilla' | 'chocolate' | 'blueberry' | 'golden';

interface FallingScoop {
  id: number;
  x: number;
  y: number;
  vy: number;
  rot: number;
  vrot: number;
  flavor: Flavor;
  size: number;
}

interface PopParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface PopupLabel {
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
}

const FLAVOR_COLORS: Record<Flavor, { top: string; shade: string; drizzle?: string }> = {
  strawberry: { top: '#F8A9C4', shade: '#E07FA0', drizzle: '#FFF5F8' },
  vanilla: { top: '#FFF4DE', shade: '#EBDCB8', drizzle: '#F4B6C2' },
  chocolate: { top: '#8D5B4C', shade: '#683E32', drizzle: '#D7A98C' },
  blueberry: { top: '#B5B4F2', shade: '#8C8AD6', drizzle: '#EEF0FF' },
  golden: { top: '#F5D882', shade: '#D4A942', drizzle: '#FFFDF0' },
};

export function IceCreamGame({ sound, onWin }: IceCreamGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundRef = useRef(sound);
  soundRef.current = sound;

  const [phase, setPhase] = useState<'ready' | 'playing' | 'won' | 'timeout'>('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);

  const bowlXRef = useRef(W / 2);
  const bowlBounceRef = useRef(0);
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const scoopsRef = useRef<FallingScoop[]>([]);
  const particlesRef = useRef<PopParticle[]>([]);
  const popupsRef = useRef<PopupLabel[]>([]);
  const scoreRef = useRef(0);
  const timeRef = useRef(ROUND_SECONDS);
  const spawnTimerRef = useRef(0.3);
  const nextIdRef = useRef(1);
  const phaseRef = useRef<'ready' | 'playing' | 'won' | 'timeout'>('ready');
  const lastUiTimeRef = useRef(ROUND_SECONDS);

  const startGame = useCallback(() => {
    soundRef.current.playClick();
    scoopsRef.current = [];
    particlesRef.current = [];
    popupsRef.current = [];
    scoreRef.current = 0;
    timeRef.current = ROUND_SECONDS;
    lastUiTimeRef.current = ROUND_SECONDS;
    spawnTimerRef.current = 0.25;
    bowlXRef.current = W / 2;
    setScore(0);
    setTimeLeft(ROUND_SECONDS);
    phaseRef.current = 'playing';
    setPhase('playing');
  }, []);

  // Keyboard support (Arrow keys + A/D)
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keysRef.current.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keysRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  const moveBowlToClient = useCallback((clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * W;
    bowlXRef.current = Math.max(BOWL_HALF_W + 8, Math.min(W - BOWL_HALF_W - 8, x));
  }, []);

  // Main 60fps loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;

    const spawnScoop = () => {
      const r = Math.random();
      const flavor: Flavor =
        r < 0.14
          ? 'golden'
          : r < 0.38
          ? 'strawberry'
          : r < 0.6
          ? 'vanilla'
          : r < 0.8
          ? 'chocolate'
          : 'blueberry';

      scoopsRef.current.push({
        id: nextIdRef.current++,
        x: 60 + Math.random() * (W - 120),
        y: -40,
        vy: flavor === 'golden' ? 235 + Math.random() * 50 : 155 + Math.random() * 75,
        rot: (Math.random() - 0.5) * 0.4,
        vrot: (Math.random() - 0.5) * 0.9,
        flavor,
        size: flavor === 'golden' ? 24 : 21 + Math.random() * 3,
      });
    };

    const drawIceCream = (s: FallingScoop, time: number) => {
      const palette = FLAVOR_COLORS[s.flavor];
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);

      if (s.flavor === 'golden') {
        const pulse = 10 + Math.sin(time * 9) * 5;
        ctx.shadowColor = 'rgba(232,199,122,0.95)';
        ctx.shadowBlur = pulse;
      }

      // Waffle cone
      ctx.fillStyle = '#E8BE82';
      ctx.beginPath();
      ctx.moveTo(-s.size * 0.72, 2);
      ctx.lineTo(s.size * 0.72, 2);
      ctx.lineTo(0, s.size * 1.48);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Subtle waffle lines
      ctx.strokeStyle = 'rgba(165, 114, 54, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-s.size * 0.4, 2);
      ctx.lineTo(s.size * 0.16, s.size * 1.0);
      ctx.moveTo(s.size * 0.4, 2);
      ctx.lineTo(-s.size * 0.16, s.size * 1.0);
      ctx.stroke();

      // Scoop body
      ctx.fillStyle = palette.top;
      ctx.beginPath();
      ctx.arc(0, -s.size * 0.25, s.size * 0.88, Math.PI * 0.88, Math.PI * 2.12);
      ctx.arc(s.size * 0.48, 2, s.size * 0.36, 0, Math.PI);
      ctx.arc(0, 4, s.size * 0.36, 0, Math.PI);
      ctx.arc(-s.size * 0.48, 2, s.size * 0.36, 0, Math.PI);
      ctx.closePath();
      ctx.fill();

      // Scoop highlight
      ctx.fillStyle = palette.drizzle ?? '#FFFFFF';
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.ellipse(-s.size * 0.3, -s.size * 0.55, s.size * 0.28, s.size * 0.15, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Cute sprinkles
      const spColors = s.flavor === 'golden' ? ['#FFF8ED', '#EFA9C3', '#FFF8ED'] : ['#EFA9C3', '#E8C77A', '#B5B4F2'];
      [
        [-8, -10, 0.4],
        [6, -12, -0.6],
        [1, -2, 0.8],
      ].forEach(([sx, sy, sr], idx) => {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(sr);
        ctx.fillStyle = spColors[idx];
        ctx.fillRect(-3.5, -1.3, 7, 2.6);
        ctx.restore();
      });

      // Cherry on golden scoop
      if (s.flavor === 'golden') {
        ctx.fillStyle = '#E06088';
        ctx.beginPath();
        ctx.arc(0, -s.size * 1.05, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawBowl = (x: number, bounce: number) => {
      const squashX = 1 + bounce * 0.12;
      const squashY = 1 - bounce * 0.12;
      ctx.save();
      ctx.translate(x, BOWL_Y);
      ctx.scale(squashX, squashY);

      // Soft shadow on ground
      ctx.fillStyle = 'rgba(86,59,87,0.14)';
      ctx.beginPath();
      ctx.ellipse(0, 34, BOWL_HALF_W * 0.85, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bowl body
      const grad = ctx.createLinearGradient(0, -10, 0, 34);
      grad.addColorStop(0, '#FFFDF9');
      grad.addColorStop(1, '#F8C8DC');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#E8C77A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-BOWL_HALF_W, -6);
      ctx.lineTo(BOWL_HALF_W, -6);
      ctx.quadraticCurveTo(BOWL_HALF_W * 0.84, 34, 0, 34);
      ctx.quadraticCurveTo(-BOWL_HALF_W * 0.84, 34, -BOWL_HALF_W, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Scalloped rim highlight
      ctx.fillStyle = '#EFA9C3';
      ctx.beginPath();
      ctx.roundRect(-BOWL_HALF_W - 4, -12, (BOWL_HALF_W + 4) * 2, 11, 6);
      ctx.fill();

      // Little heart emblem
      ctx.fillStyle = '#D46A8E';
      ctx.beginPath();
      ctx.moveTo(0, 21);
      ctx.bezierCurveTo(-11, 14, -10, 4, 0, 10);
      ctx.bezierCurveTo(10, 4, 11, 14, 0, 21);
      ctx.fill();

      ctx.restore();
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      bowlBounceRef.current = Math.max(0, bowlBounceRef.current - dt * 5.2);

      // Smooth keyboard movement
      const speed = 520;
      if (keysRef.current.left) {
        bowlXRef.current = Math.max(BOWL_HALF_W + 8, bowlXRef.current - speed * dt);
      }
      if (keysRef.current.right) {
        bowlXRef.current = Math.min(W - BOWL_HALF_W - 8, bowlXRef.current + speed * dt);
      }

      if (phaseRef.current === 'playing') {
        timeRef.current = Math.max(0, timeRef.current - dt);
        const rounded = Math.ceil(timeRef.current);
        if (rounded !== lastUiTimeRef.current) {
          lastUiTimeRef.current = rounded;
          setTimeLeft(rounded);
        }

        spawnTimerRef.current -= dt;
        if (spawnTimerRef.current <= 0) {
          spawnScoop();
          spawnTimerRef.current = Math.max(0.45, 0.72 - (ROUND_SECONDS - timeRef.current) * 0.006);
        }

        // Update falling scoops & collisions
        const kept: FallingScoop[] = [];
        for (const s of scoopsRef.current) {
          s.y += s.vy * dt;
          s.rot += s.vrot * dt;

          const caught =
            s.y >= BOWL_Y - 26 &&
            s.y <= BOWL_Y + 22 &&
            Math.abs(s.x - bowlXRef.current) <= BOWL_HALF_W + 14;

          if (caught) {
            const pts = s.flavor === 'golden' ? 2 : 1;
            scoreRef.current += pts;
            setScore(scoreRef.current);
            bowlBounceRef.current = 1;

            if (s.flavor === 'golden') {
              soundRef.current.playGoldenCatch();
            } else {
              soundRef.current.playCatch();
            }

            // Sprinkle burst
            for (let i = 0; i < (s.flavor === 'golden' ? 14 : 8); i++) {
              const ang = -Math.PI + Math.random() * Math.PI;
              const spd = 80 + Math.random() * 140;
              particlesRef.current.push({
                x: s.x,
                y: BOWL_Y - 10,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 40,
                life: 0,
                color: i % 2 === 0 ? FLAVOR_COLORS[s.flavor].top : '#E8C77A',
                size: 3.5 + Math.random() * 3,
              });
            }

            popupsRef.current.push({
              x: s.x,
              y: BOWL_Y - 28,
              text: s.flavor === 'golden' ? 'Golden +2!' : '+1',
              life: 0,
              color: s.flavor === 'golden' ? '#B88B3A' : '#B34D70',
            });

            if (scoreRef.current >= TARGET_SCOOPS && phaseRef.current === 'playing') {
              phaseRef.current = 'won';
              setPhase('won');
              soundRef.current.playWin();
              window.setTimeout(() => onWin(scoreRef.current), 600);
            }
          } else if (s.y < H + 50) {
            kept.push(s);
          }
        }
        scoopsRef.current = kept;

        if (timeRef.current <= 0 && scoreRef.current < TARGET_SCOOPS && phaseRef.current === 'playing') {
          phaseRef.current = 'timeout';
          setPhase('timeout');
          soundRef.current.playError();
        }
      }

      // Particles & popups
      particlesRef.current.forEach((p) => {
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 320 * dt;
      });
      particlesRef.current = particlesRef.current.filter((p) => p.life < 0.65);

      popupsRef.current.forEach((f) => {
        f.life += dt;
        f.y -= 50 * dt;
      });
      popupsRef.current = popupsRef.current.filter((f) => f.life < 0.8);

      // Render
      ctx.clearRect(0, 0, W, H);
      scoopsRef.current.forEach((s) => drawIceCream(s, elapsed));
      drawBowl(bowlXRef.current, bowlBounceRef.current);

      particlesRef.current.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p.life / 0.65);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      popupsRef.current.forEach((f) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - f.life / 0.8);
        ctx.font = '800 18px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      });

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [onWin]);

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Unboxed live HUD */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1 text-sm font-semibold text-[#563B57] game-counter">
        <div className="flex items-center gap-2">
          <span>Scoops caught: {Math.min(score, TARGET_SCOOPS)} / {TARGET_SCOOPS}</span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <span className={timeLeft <= 7 && phase === 'playing' ? 'text-[#B34D70] font-extrabold' : ''}>
            Time: {timeLeft}s
          </span>
        </div>

        <button
          type="button"
          onClick={startGame}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold text-[#563B57] hover:bg-[#563B57]/10 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Restart</span>
        </button>
      </div>

      {/* Canvas Arena */}
      <div className="relative overflow-hidden rounded-3xl border border-[#F8C8DC] bg-[#FFF8F5]/52 shadow-[0_22px_50px_-20px_rgba(179,77,112,0.22)] backdrop-blur-[1px]">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onMouseMove={(e) => moveBowlToClient(e.clientX)}
          onTouchStart={(e) => {
            if (e.touches[0]) moveBowlToClient(e.touches[0].clientX);
          }}
          onTouchMove={(e) => {
            if (e.touches[0]) moveBowlToClient(e.touches[0].clientX);
          }}
          className="game-surface block aspect-[800/480] w-full cursor-pointer"
        />

        {phase === 'ready' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FFF8ED]/75 p-6 text-center backdrop-blur-[2px]">
            <p className="font-display text-2xl font-semibold text-[#3E2A3F] sm:text-3xl">
              Save the Ice Cream!
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#6B4E6C]">
              Catch {TARGET_SCOOPS} falling ice creams in {ROUND_SECONDS} seconds. Golden scoops are worth +2!
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-6 rounded-full bg-[#563B57] px-8 py-3 text-sm font-bold text-[#FFF8ED] shadow-md transition-transform hover:scale-[1.03] hover:bg-[#6A4A6B] cursor-pointer"
            >
              Start Rescue
            </button>
          </div>
        )}

        {phase === 'timeout' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FFF8ED]/86 p-6 text-center backdrop-blur-sm">
            <p className="font-display text-2xl font-semibold text-[#3E2A3F]">
              Time’s up!
            </p>
            <p className="mt-1.5 text-sm text-[#6B4E6C]">
              You rescued {score} of {TARGET_SCOOPS} scoops — so close! Ready for another scoop?
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-5 rounded-full bg-[#563B57] px-7 py-2.5 text-sm font-bold text-[#FFF8ED] shadow-md hover:bg-[#6A4A6B] cursor-pointer"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      <p className="mt-3 text-center text-xs text-[#755877]">
        Move with your mouse, touch &amp; drag, or left/right arrow keys.
      </p>
    </div>
  );
}

import { RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SoundApi } from '../hooks/useSound';

interface BowArrowGameProps {
  sound: SoundApi;
  onWin: (score: number) => void;
}

const W = 800;
const H = 460;
const BOW_X = 112;
const BOW_Y = 262;
const TARGET_HITS = 5;
const MAX_ARROWS = 12;
const ARROW_SPEED = 760;
const GRAVITY = 240;

interface HeartTarget {
  id: number;
  x: number;
  baseY: number;
  y: number;
  vx: number;
  amp: number;
  freq: number;
  phase: number;
  radius: number;
  color: string;
  golden: boolean;
  hit: boolean;
}

interface Arrow {
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  isHeart: boolean;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
}

function drawHeartPath(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.72);
  ctx.bezierCurveTo(x - r * 1.15, y + r * 0.02, x - r * 1.05, y - r * 0.9, x, y - r * 0.3);
  ctx.bezierCurveTo(x + r * 1.05, y - r * 0.9, x + r * 1.15, y + r * 0.02, x, y + r * 0.72);
  ctx.closePath();
}

export function BowArrowGame({ sound, onWin }: BowArrowGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundRef = useRef(sound);
  soundRef.current = sound;

  const [hits, setHits] = useState(0);
  const [arrowsLeft, setArrowsLeft] = useState(MAX_ARROWS);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'won' | 'retry'>('ready');

  const aimAngleRef = useRef(-0.22);
  const targetsRef = useRef<HeartTarget[]>([]);
  const arrowsRef = useRef<Arrow[]>([]);
  const particlesRef = useRef<BurstParticle[]>([]);
  const popupsRef = useRef<FloatingText[]>([]);
  const nextIdRef = useRef(1);
  const spawnTimerRef = useRef(0);
  const hitsRef = useRef(0);
  const arrowsLeftRef = useRef(MAX_ARROWS);
  const phaseRef = useRef<'ready' | 'playing' | 'won' | 'retry'>('ready');
  const pullRecoilRef = useRef(0);

  const spawnTarget = useCallback((initialX?: number) => {
    const colors = ['#F08FB1', '#EFA9C3', '#C9B3F5', '#F7A99A'];
    const golden = Math.random() < 0.16;
    const radius = golden ? 20 : 22 + Math.random() * 8;
    const baseY = 95 + Math.random() * 245;
    targetsRef.current.push({
      id: nextIdRef.current++,
      x: initialX ?? W + 40,
      baseY,
      y: baseY,
      vx: golden ? -115 : -(70 + Math.random() * 55),
      amp: 18 + Math.random() * 28,
      freq: 1.4 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      radius,
      color: golden ? '#E8C77A' : colors[Math.floor(Math.random() * colors.length)],
      golden,
      hit: false,
    });
  }, []);

  const resetGame = useCallback(
    (startImmediately = true) => {
      targetsRef.current = [];
      arrowsRef.current = [];
      particlesRef.current = [];
      popupsRef.current = [];
      hitsRef.current = 0;
      arrowsLeftRef.current = MAX_ARROWS;
      spawnTimerRef.current = 0.2;
      setHits(0);
      setArrowsLeft(MAX_ARROWS);
      const nextPhase = startImmediately ? 'playing' : 'ready';
      phaseRef.current = nextPhase;
      setPhase(nextPhase);

      // Seed three welcoming targets on screen right away
      spawnTarget(410);
      spawnTarget(575);
      spawnTarget(715);
    },
    [spawnTarget]
  );

  useEffect(() => {
    resetGame(false);
  }, [resetGame]);

  const shootArrow = useCallback(() => {
    if (phaseRef.current === 'ready') {
      phaseRef.current = 'playing';
      setPhase('playing');
    }
    if (phaseRef.current !== 'playing') return;
    if (arrowsLeftRef.current <= 0) return;

    const angle = aimAngleRef.current;
    arrowsRef.current.push({
      x: BOW_X + Math.cos(angle) * 28,
      y: BOW_Y + Math.sin(angle) * 28,
      vx: Math.cos(angle) * ARROW_SPEED,
      vy: Math.sin(angle) * ARROW_SPEED,
      active: true,
    });

    arrowsLeftRef.current -= 1;
    setArrowsLeft(arrowsLeftRef.current);
    pullRecoilRef.current = 1;
    soundRef.current.playArrowShoot();
  }, []);

  const updateAimFromClient = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * W;
    const y = ((clientY - rect.top) / rect.height) * H;
    const raw = Math.atan2(y - BOW_Y, Math.max(40, x - BOW_X));
    aimAngleRef.current = Math.max(-1.02, Math.min(0.58, raw));
  }, []);

  // Main 60fps canvas animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const drawCupid = (time: number, angle: number) => {
      const bob = Math.sin(time * 2.1) * 5;
      ctx.save();
      ctx.translate(BOW_X - 38, BOW_Y + 34 + bob);

      // Fluffy cloud perch
      ctx.fillStyle = 'rgba(255, 252, 246, 0.94)';
      ctx.beginPath();
      ctx.arc(-28, 30, 22, 0, Math.PI * 2);
      ctx.arc(-2, 22, 28, 0, Math.PI * 2);
      ctx.arc(28, 30, 24, 0, Math.PI * 2);
      ctx.arc(52, 34, 18, 0, Math.PI * 2);
      ctx.fill();

      // Tiny wing
      ctx.save();
      ctx.rotate(Math.sin(time * 5.2) * 0.14);
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = '#EFA9C3';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.quadraticCurveTo(-38, -32, -32, -4);
      ctx.quadraticCurveTo(-24, 8, -8, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Dress / tunic
      ctx.fillStyle = '#F8C8DC';
      ctx.beginPath();
      ctx.moveTo(-12, 16);
      ctx.lineTo(14, 16);
      ctx.lineTo(18, 40);
      ctx.lineTo(-16, 40);
      ctx.closePath();
      ctx.fill();

      // Head
      ctx.fillStyle = '#FFE4D1';
      ctx.beginPath();
      ctx.arc(2, -12, 16, 0, Math.PI * 2);
      ctx.fill();

      // Cute curl hair
      ctx.fillStyle = '#C98A63';
      ctx.beginPath();
      ctx.arc(-2, -18, 15, Math.PI * 0.9, Math.PI * 2.05);
      ctx.fill();

      // Cheek blush & happy eye
      ctx.fillStyle = '#F09BB8';
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(9, -8, 4, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#563B57';
      ctx.beginPath();
      ctx.arc(9, -13, 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Gold halo
      ctx.strokeStyle = '#E8C77A';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(2, -31, 11, 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();

      // Aimable Bow at (BOW_X, BOW_Y)
      ctx.save();
      ctx.translate(BOW_X, BOW_Y);
      ctx.rotate(angle);

      const recoil = pullRecoilRef.current * 8;
      // Bowstring
      ctx.strokeStyle = 'rgba(86,59,87,0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(-8 + recoil, 0);
      ctx.lineTo(0, 34);
      ctx.stroke();

      // Golden bow arc
      ctx.strokeStyle = '#C89844';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-18, 0, 38, -1.05, 1.05);
      ctx.stroke();

      // Center blush grip
      ctx.strokeStyle = '#EFA9C3';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(20, -6);
      ctx.lineTo(20, 6);
      ctx.stroke();

      // Ready arrow resting on bow
      if (arrowsLeftRef.current > 0 && phaseRef.current !== 'won') {
        ctx.strokeStyle = '#755877';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-6 + recoil, 0);
        ctx.lineTo(36, 0);
        ctx.stroke();
        // Heart tip
        ctx.fillStyle = '#D46A8E';
        drawHeartPath(ctx, 38, 0, 5.8);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawTrajectory = (angle: number) => {
      if (phaseRef.current === 'won' || phaseRef.current === 'retry' || arrowsLeftRef.current <= 0) {
        return;
      }
      ctx.save();
      const vx = Math.cos(angle) * ARROW_SPEED;
      const vy = Math.sin(angle) * ARROW_SPEED;
      for (let i = 1; i <= 7; i++) {
        const t = i * 0.055;
        const px = BOW_X + Math.cos(angle) * 28 + vx * t;
        const py = BOW_Y + Math.sin(angle) * 28 + vy * t + 0.5 * GRAVITY * t * t;
        ctx.fillStyle = `rgba(86, 59, 87, ${0.42 - i * 0.048})`;
        ctx.beginPath();
        ctx.arc(px, py, 3.2 - i * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;
      pullRecoilRef.current = Math.max(0, pullRecoilRef.current - dt * 5);

      // Update targets
      if (phaseRef.current === 'playing' || phaseRef.current === 'ready') {
        spawnTimerRef.current -= dt;
        if (spawnTimerRef.current <= 0 && targetsRef.current.length < 5) {
          spawnTarget();
          spawnTimerRef.current = 1.25 + Math.random() * 0.7;
        }
      }

      targetsRef.current.forEach((t) => {
        t.x += t.vx * dt;
        t.y = t.baseY + Math.sin(elapsed * t.freq + t.phase) * t.amp;
      });
      targetsRef.current = targetsRef.current.filter((t) => !t.hit && t.x > -60);

      // Update arrows & collisions
      arrowsRef.current.forEach((a) => {
        if (!a.active) return;
        a.vy += GRAVITY * dt;
        a.x += a.vx * dt;
        a.y += a.vy * dt;

        // Check collision with heart targets
        for (const t of targetsRef.current) {
          if (t.hit) continue;
          const dx = a.x - t.x;
          const dy = a.y - t.y;
          if (Math.hypot(dx, dy) <= t.radius + 14) {
            t.hit = true;
            a.active = false;
            const value = t.golden ? 2 : 1;
            hitsRef.current += value;
            setHits(hitsRef.current);
            soundRef.current.playHeartHit();

            // Heart burst particles
            for (let p = 0; p < (t.golden ? 18 : 12); p++) {
              const ang = (p / (t.golden ? 18 : 12)) * Math.PI * 2 + Math.random() * 0.2;
              const spd = 70 + Math.random() * 140;
              particlesRef.current.push({
                x: t.x,
                y: t.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 35,
                life: 0,
                maxLife: 0.7 + Math.random() * 0.4,
                size: 4 + Math.random() * 5,
                color: p % 2 === 0 ? t.color : '#FFF8ED',
                isHeart: p % 3 === 0,
              });
            }

            popupsRef.current.push({
              x: t.x,
              y: t.y - 12,
              text: t.golden ? '+2 ♡' : '+1 ♡',
              life: 0,
              color: t.golden ? '#B88B3A' : '#B34D70',
            });

            if (hitsRef.current >= TARGET_HITS && phaseRef.current !== 'won') {
              phaseRef.current = 'won';
              setPhase('won');
              soundRef.current.playWin();
              window.setTimeout(() => onWin(hitsRef.current), 650);
            }
            break;
          }
        }

        if (a.x > W + 50 || a.y > H + 50 || a.y < -60) {
          a.active = false;
        }
      });

      arrowsRef.current = arrowsRef.current.filter((a) => a.active);

      // Check retry state if all arrows spent and none flying
      if (
        phaseRef.current === 'playing' &&
        arrowsLeftRef.current === 0 &&
        arrowsRef.current.length === 0 &&
        hitsRef.current < TARGET_HITS
      ) {
        phaseRef.current = 'retry';
        setPhase('retry');
        soundRef.current.playError();
      }

      // Particles & popups
      particlesRef.current.forEach((p) => {
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 190 * dt;
      });
      particlesRef.current = particlesRef.current.filter((p) => p.life < p.maxLife);

      popupsRef.current.forEach((f) => {
        f.life += dt;
        f.y -= 42 * dt;
      });
      popupsRef.current = popupsRef.current.filter((f) => f.life < 0.9);

      // Render
      ctx.clearRect(0, 0, W, H);

      // Faint floating ambient clouds inside arena
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      const cOff = (elapsed * 10) % (W + 180);
      ctx.beginPath();
      ctx.arc(W - cOff + 90, 90, 26, 0, Math.PI * 2);
      ctx.arc(W - cOff + 118, 94, 20, 0, Math.PI * 2);
      ctx.arc(W - cOff + 66, 96, 18, 0, Math.PI * 2);
      ctx.fill();

      drawTrajectory(aimAngleRef.current);

      // Draw targets
      targetsRef.current.forEach((t) => {
        ctx.save();
        // Little fluttering wings on heart targets
        ctx.fillStyle = 'rgba(255,252,246,0.92)';
        const flap = Math.sin(elapsed * 9 + t.phase) * 0.25;
        ctx.save();
        ctx.translate(t.x - t.radius * 0.85, t.y - 4);
        ctx.rotate(-0.3 + flap);
        ctx.beginPath();
        ctx.ellipse(-8, 0, 10, 5, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.translate(t.x + t.radius * 0.85, t.y - 4);
        ctx.rotate(0.3 - flap);
        ctx.beginPath();
        ctx.ellipse(8, 0, 10, 5, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Glow for golden hearts
        if (t.golden) {
          ctx.shadowColor = 'rgba(232, 199, 122, 0.85)';
          ctx.shadowBlur = 16;
        }
        ctx.fillStyle = t.color;
        drawHeartPath(ctx, t.x, t.y, t.radius);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Inner highlight
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(t.x - t.radius * 0.35, t.y - t.radius * 0.22, t.radius * 0.22, Math.PI, Math.PI * 1.65);
        ctx.stroke();
        ctx.restore();
      });

      // Draw Cupid & bow
      drawCupid(elapsed, aimAngleRef.current);

      // Draw flying arrows
      arrowsRef.current.forEach((a) => {
        const ang = Math.atan2(a.vy, a.vx);
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(ang);
        // Shaft
        ctx.strokeStyle = '#563B57';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(14, 0);
        ctx.stroke();
        // Fletching feathers
        ctx.fillStyle = '#EFA9C3';
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(-34, -7);
        ctx.lineTo(-20, -2);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(-34, 7);
        ctx.lineTo(-20, 2);
        ctx.closePath();
        ctx.fill();
        // Heart tip
        ctx.fillStyle = '#D46A8E';
        drawHeartPath(ctx, 16, 0, 6.2);
        ctx.fill();
        ctx.restore();
      });

      // Draw particles
      particlesRef.current.forEach((p) => {
        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        if (p.isHeart) {
          drawHeartPath(ctx, p.x, p.y, p.size);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // Draw popups
      popupsRef.current.forEach((f) => {
        const alpha = 1 - f.life / 0.9;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.font = '700 22px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      });

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [onWin, spawnTarget]);

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Tidy Unboxed HUD */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1 text-sm font-semibold text-[#563B57] game-counter">
        <div className="flex items-center gap-2">
          <span>Hearts hit: {Math.min(hits, TARGET_HITS)} / {TARGET_HITS}</span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <span>Arrows left: {arrowsLeft}</span>
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            resetGame(true);
          }}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold text-[#563B57] hover:bg-[#563B57]/10 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Restart</span>
        </button>
      </div>

      {/* Playable Arena */}
      <div className="relative overflow-hidden rounded-3xl border border-[#E8C77A]/50 bg-[#FFF5EC]/55 shadow-[0_22px_50px_-20px_rgba(86,59,87,0.22)] backdrop-blur-[2px]">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onMouseMove={(e) => updateAimFromClient(e.clientX, e.clientY)}
          onClick={(e) => {
            updateAimFromClient(e.clientX, e.clientY);
            shootArrow();
          }}
          onTouchStart={(e) => {
            const touch = e.touches[0];
            if (touch) updateAimFromClient(touch.clientX, touch.clientY);
          }}
          onTouchMove={(e) => {
            const touch = e.touches[0];
            if (touch) updateAimFromClient(touch.clientX, touch.clientY);
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            shootArrow();
          }}
          className="game-surface block aspect-[800/460] w-full cursor-crosshair"
        />

        {phase === 'ready' && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4">
            <span className="rounded-full bg-[#FFF8ED]/88 px-4 py-1.5 text-xs font-bold text-[#563B57] shadow-sm">
              Aim with mouse or touch, then click/release to shoot 5 hearts!
            </span>
          </div>
        )}

        {phase === 'retry' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FFF8ED]/82 p-6 text-center backdrop-blur-sm">
            <p className="font-display text-2xl font-semibold text-[#3E2A3F]">
              Oh no, out of arrows!
            </p>
            <p className="mt-1.5 text-sm text-[#6B4E6C]">
              You hit {hits} of {TARGET_HITS} hearts — even Cupid needs a second try sometimes.
            </p>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                resetGame(true);
              }}
              className="mt-5 rounded-full bg-[#563B57] px-7 py-2.5 text-sm font-bold text-[#FFF8ED] shadow-md hover:bg-[#6A4A6B] cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}
      </div>

      <p className="mt-3 text-center text-xs text-[#755877]">
        Golden winged hearts count as 2 hits. Hit {TARGET_HITS} hearts before running out of arrows.
      </p>
    </div>
  );
}

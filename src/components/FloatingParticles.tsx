import { useMemo } from 'react';

export type ParticleTheme = 'hearts' | 'sparkles' | 'stars' | 'sprinkles' | 'petals';

interface FloatingParticlesProps {
  theme?: ParticleTheme;
  density?: number;
  className?: string;
}

/**
 * Lightweight CSS-driven ambient particles (hearts, twinkling stars, sparkles, shooting stars, rose petals).
 * Uses only transform & opacity and honors prefers-reduced-motion.
 */
export function FloatingParticles({
  theme = 'hearts',
  density = 16,
  className = '',
}: FloatingParticlesProps) {
  const items = useMemo(() => {
    const seeded = (n: number) => {
      const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    return Array.from({ length: density }, (_, i) => ({
      id: i,
      left: seeded(i + 1) * 96 + 2,
      top: seeded(i + 31) * 94 + 2,
      size:
        theme === 'stars'
          ? 2 + seeded(i + 7) * 3.5
          : theme === 'petals'
          ? 10 + seeded(i + 7) * 10
          : 8 + seeded(i + 7) * 12,
      delay: seeded(i + 19) * 9,
      dur:
        theme === 'hearts' || theme === 'petals'
          ? 12 + seeded(i + 23) * 10
          : 2.8 + seeded(i + 23) * 3.4,
      color:
        theme === 'stars'
          ? i % 3 === 0
            ? '#FFF4C9'
            : i % 3 === 1
            ? '#E8C77A'
            : '#DCD0FF'
          : theme === 'petals'
          ? i % 3 === 0
            ? '#F4A6C1'
            : i % 3 === 1
            ? '#EFA9C3'
            : '#FFD4DA'
          : i % 3 === 0
          ? '#F8C8DC'
          : i % 3 === 1
          ? '#E8C77A'
          : '#EFA9C3',
    }));
  }, [density, theme]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {theme === 'hearts' &&
        items.map((p) => (
          <svg
            key={p.id}
            viewBox="0 0 24 24"
            fill={p.color}
            className="animate-float-up absolute opacity-0"
            style={{
              left: `${p.left}%`,
              bottom: '-28px',
              width: `${p.size}px`,
              height: `${p.size}px`,
              ['--dur' as string]: `${p.dur}s`,
              ['--delay' as string]: `${p.delay}s`,
            }}
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        ))}

      {theme === 'petals' &&
        items.map((p) => (
          <svg
            key={p.id}
            viewBox="0 0 24 24"
            fill={p.color}
            className="animate-float-up absolute opacity-0"
            style={{
              left: `${p.left}%`,
              bottom: '-28px',
              width: `${p.size}px`,
              height: `${p.size * 1.25}px`,
              ['--dur' as string]: `${p.dur}s`,
              ['--delay' as string]: `${p.delay}s`,
            }}
          >
            <path d="M12 2 C6 5 3 12 6 18 C8.5 22 14.5 22 18 17 C21 12 18 5 12 2 Z" opacity="0.82" />
          </svg>
        ))}

      {theme === 'sparkles' &&
        items.map((p) => (
          <svg
            key={p.id}
            viewBox="0 0 24 24"
            fill={p.color}
            className="animate-twinkle absolute"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              ['--dur' as string]: `${p.dur}s`,
              ['--delay' as string]: `${p.delay}s`,
            }}
          >
            <path d="M12 2l2.1 7.9L22 12l-7.9 2.1L12 22l-2.1-7.9L2 12l7.9-2.1L12 2z" />
          </svg>
        ))}

      {theme === 'sprinkles' &&
        items.map((p) => (
          <span
            key={p.id}
            className="animate-twinkle absolute rounded-full"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: `${Math.max(4, p.size * 0.65)}px`,
              height: `${Math.max(8, p.size * 1.15)}px`,
              backgroundColor: p.color,
              transform: `rotate(${(p.id * 37) % 180}deg)`,
              ['--dur' as string]: `${p.dur + 1.2}s`,
              ['--delay' as string]: `${p.delay}s`,
            }}
          />
        ))}

      {theme === 'stars' && (
        <>
          {items.map((p) => (
            <span
              key={p.id}
              className="animate-twinkle absolute rounded-full"
              style={{
                left: `${p.left}%`,
                top: `${p.top}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                boxShadow: `0 0 ${p.size * 2.5}px ${p.color}`,
                ['--dur' as string]: `${p.dur}s`,
                ['--delay' as string]: `${p.delay}s`,
              }}
            />
          ))}
          <span
            className="animate-shoot-star absolute right-[12%] top-[14%] h-[2px] w-24 rounded-full bg-gradient-to-l from-[#FFF6D6] via-[#E8C77A] to-transparent"
            style={{ ['--dur' as string]: '7.5s', ['--delay' as string]: '0.8s' }}
          />
          <span
            className="animate-shoot-star absolute right-[28%] top-[28%] h-[1.5px] w-20 rounded-full bg-gradient-to-l from-[#FFF6D6] via-[#DCD0FF] to-transparent"
            style={{ ['--dur' as string]: '9.5s', ['--delay' as string]: '4.2s' }}
          />
        </>
      )}
    </div>
  );
}

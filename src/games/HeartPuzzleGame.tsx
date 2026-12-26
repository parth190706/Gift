import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useCallback, useRef, useState, type PointerEvent } from 'react';
import type { SoundApi } from '../hooks/useSound';

interface HeartPuzzleGameProps {
  sound: SoundApi;
  onWin: () => void;
}

interface PuzzlePieceDef {
  id: number;
  label: string;
  // Center offset relative to heart origin (0,0) in logical board space
  clipPath: string;
  // Color accent for gentle pastel mosaic tint
  fill: string;
  // Home tray position (cx, cy) inside SVG viewBox 760×470
  trayX: number;
  trayY: number;
}

const VB_W = 760;
const VB_H = 470;
const HEART_CX = 380;
const HEART_CY = 178;
const SNAP_DIST = 48;

// Full lush heart centered at (0,0), spanning roughly x: [-150, 150], y: [-125, 145]
const HEART_PATH =
  'M 0 -76 C -26 -128 -148 -126 -148 -30 C -148 44 -58 98 0 144 C 58 98 148 44 148 -30 C 148 -126 26 -128 0 -76 Z';

// 6 interlocking curved slices covering the entire heart region
const PIECES: PuzzlePieceDef[] = [
  {
    id: 0,
    label: 'Top Left',
    clipPath: 'M -170 -150 L 0 -150 C -12 -100 12 -52 0 -4 C -58 8 -114 -16 -170 -4 Z',
    fill: '#F8B9D2',
    trayX: 112,
    trayY: 368,
  },
  {
    id: 1,
    label: 'Top Right',
    clipPath: 'M 0 -150 L 170 -150 L 170 -4 C 114 8 58 -16 0 -4 C -12 -52 12 -100 0 -150 Z',
    fill: '#E8B8EC',
    trayX: 256,
    trayY: 368,
  },
  {
    id: 2,
    label: 'Mid Left',
    clipPath: 'M -170 -4 C -114 -16 -58 8 0 -4 C 12 30 -12 56 0 82 C -58 92 -114 68 -170 82 Z',
    fill: '#F9CFE0',
    trayX: 400,
    trayY: 368,
  },
  {
    id: 3,
    label: 'Mid Right',
    clipPath: 'M 0 -4 C 58 -16 114 8 170 -4 L 170 82 C 114 68 58 92 0 82 C -12 56 12 30 0 -4 Z',
    fill: '#FFD4BC',
    trayX: 544,
    trayY: 368,
  },
  {
    id: 4,
    label: 'Bottom Left',
    clipPath: 'M -170 82 C -114 68 -58 92 0 82 C 8 112 -8 138 0 165 L -170 165 Z',
    fill: '#EFA9C3',
    trayX: 656,
    trayY: 355,
  },
  {
    id: 5,
    label: 'Bottom Right',
    clipPath: 'M 0 82 C 58 92 114 68 170 82 L 170 165 L 0 165 C -8 138 8 112 0 82 Z',
    fill: '#D9C5FA',
    trayX: 660,
    trayY: 168,
  },
];

// Clean evenly spaced tray slots along bottom & sides so every piece has wide mobile hit target
const TRAY_SLOTS: { x: number; y: number }[] = [
  { x: 105, y: 120 },
  { x: 105, y: 270 },
  { x: 170, y: 392 },
  { x: 380, y: 392 },
  { x: 590, y: 392 },
  { x: 655, y: 195 },
];

// Compute centroid offset of each piece inside heart space so dragging centers nicely under finger
const PIECE_ANCHOR: { dx: number; dy: number }[] = [
  { dx: -72, dy: -52 },
  { dx: 72, dy: -52 },
  { dx: -70, dy: 34 },
  { dx: 70, dy: 34 },
  { dx: -44, dy: 108 },
  { dx: 44, dy: 108 },
];

export function HeartPuzzleGame({ sound, onWin }: HeartPuzzleGameProps) {
  const prefersReduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [placed, setPlaced] = useState<number[]>([]);
  const [dragging, setDragging] = useState<{
    id: number;
    x: number;
    y: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const [justSnapped, setJustSnapped] = useState<number | null>(null);
  const [bounceId, setBounceId] = useState<number | null>(null);
  const [completed, setCompleted] = useState(false);

  const getSvgPt = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * VB_W,
      y: ((clientY - rect.top) / rect.height) * VB_H,
    };
  }, []);

  const handlePieceDown = (pieceId: number, e: PointerEvent<SVGGElement>) => {
    if (placed.includes(pieceId) || completed) return;
    e.stopPropagation();
    const pt = getSvgPt(e.clientX, e.clientY);
    if (!pt) return;

    const slot = TRAY_SLOTS[pieceId];
    const anchor = PIECE_ANCHOR[pieceId];
    // Piece origin in SVG space when sitting in its tray slot
    const currentOriginX = slot.x - anchor.dx * 0.78;
    const currentOriginY = slot.y - anchor.dy * 0.78;

    sound.playClick();
    setDragging({
      id: pieceId,
      x: currentOriginX,
      y: currentOriginY,
      offsetX: pt.x - currentOriginX,
      offsetY: pt.y - currentOriginY,
    });
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    const pt = getSvgPt(e.clientX, e.clientY);
    if (!pt) return;
    setDragging((prev) =>
      prev ? { ...prev, x: pt.x - prev.offsetX, y: pt.y - prev.offsetY } : null
    );
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    const { id, x, y } = dragging;
    setDragging(null);

    const dist = Math.hypot(x - HEART_CX, y - HEART_CY);
    if (dist <= SNAP_DIST) {
      const nextPlaced = [...placed, id];
      setPlaced(nextPlaced);
      setJustSnapped(id);
      sound.playStarConnect(nextPlaced.length - 1);
      window.setTimeout(() => setJustSnapped((cur) => (cur === id ? null : cur)), 450);

      if (nextPlaced.length === PIECES.length) {
        setCompleted(true);
        sound.playWin();
        window.setTimeout(() => onWin(), 1150);
      }
    } else {
      sound.playError();
      setBounceId(id);
      window.setTimeout(() => setBounceId((cur) => (cur === id ? null : cur)), 320);
    }
  };

  const resetPuzzle = () => {
    sound.playClick();
    setPlaced([]);
    setDragging(null);
    setJustSnapped(null);
    setBounceId(null);
    setCompleted(false);
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Unboxed HUD */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1 text-sm font-semibold text-[#563B57] game-counter">
        <div className="flex items-center gap-2">
          <span>Pieces placed: {placed.length} / {PIECES.length}</span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <span>{completed ? 'Heart complete' : 'Drag each piece into the heart'}</span>
        </div>

        <button
          type="button"
          onClick={resetPuzzle}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold text-[#563B57] hover:bg-[#563B57]/10 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Puzzle Canvas */}
      <div className="paper-card relative overflow-hidden rounded-3xl p-2 sm:p-4">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="game-surface block aspect-[760/470] w-full touch-none"
          role="img"
          aria-label="Heart jigsaw puzzle with six draggable pieces"
        >
          <defs>
            <clipPath id="puzzle-heart-clip">
              <path d={HEART_PATH} />
            </clipPath>
            {PIECES.map((p) => (
              <clipPath key={p.id} id={`piece-clip-${p.id}`}>
                <path d={p.clipPath} />
              </clipPath>
            ))}
            <linearGradient id="wholeHeartGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F9BDD5" />
              <stop offset="50%" stopColor="#EFA9C3" />
              <stop offset="100%" stopColor="#DCD0FF" />
            </linearGradient>
            <filter id="goldPieceGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="7" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Decorative ribbon band behind heart frame */}
          <path
            d="M 190 185 Q 380 150 570 185"
            fill="none"
            stroke="#F8C8DC"
            strokeWidth="18"
            strokeLinecap="round"
            opacity="0.32"
          />

          {/* Heart Target Outline Board */}
          <g transform={`translate(${HEART_CX}, ${HEART_CY})`}>
            {/* Soft cushion background */}
            <path
              d={HEART_PATH}
              fill={completed ? 'url(#wholeHeartGlow)' : '#FFF4F7'}
              stroke={completed ? '#E8C77A' : '#EFA9C3'}
              strokeWidth={completed ? 4.5 : 2.8}
              strokeDasharray={completed ? undefined : '8 6'}
              filter={completed ? 'url(#goldPieceGlow)' : undefined}
              style={{ transition: 'all 0.6s ease' }}
            />

            {/* Faint guide seams showing where pieces fit */}
            {!completed && (
              <g clipPath="url(#puzzle-heart-clip)" opacity="0.36">
                {PIECES.map((p) => (
                  <path
                    key={`guide-${p.id}`}
                    d={p.clipPath}
                    fill="none"
                    stroke="#C58BA5"
                    strokeWidth="1.6"
                    strokeDasharray="4 4"
                  />
                ))}
              </g>
            )}

            {/* Snapped Pieces */}
            {placed.map((id) => {
              const p = PIECES[id];
              const isJust = justSnapped === id;
              return (
                <motion.g
                  key={`placed-${id}`}
                  initial={prefersReduced ? false : { scale: 1.08, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  clipPath="url(#puzzle-heart-clip)"
                >
                  <g clipPath={`url(#piece-clip-${id})`}>
                    <path
                      d={HEART_PATH}
                      fill={completed ? 'url(#wholeHeartGlow)' : p.fill}
                      stroke={isJust ? '#FFF5C4' : completed ? 'transparent' : '#FFF8ED'}
                      strokeWidth={isJust ? 6 : 2.2}
                      filter={isJust ? 'url(#goldPieceGlow)' : undefined}
                    />
                    {/* Delicate inner sheen */}
                    <ellipse cx="-62" cy="-58" rx="34" ry="18" fill="#FFFFFF" opacity="0.22" transform="rotate(-32 -62 -58)" />
                  </g>
                </motion.g>
              );
            })}

            {/* Whole Heart Final Sparkle Emblem */}
            {completed && (
              <motion.g
                initial={prefersReduced ? { opacity: 1 } : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                <ellipse cx="-58" cy="-52" rx="36" ry="16" fill="#FFFFFF" opacity="0.38" transform="rotate(-30 -58 -52)" />
                {[
                  [-160, -80], [160, -76], [-152, 84], [156, 78], [0, -138], [0, 168],
                ].map(([sx, sy], i) => (
                  <path
                    key={i}
                    d={`M ${sx} ${sy - 10} L ${sx + 3} ${sy - 3} L ${sx + 10} ${sy} L ${sx + 3} ${sy + 3} L ${sx} ${sy + 10} L ${sx - 3} ${sy + 3} L ${sx - 10} ${sy} L ${sx - 3} ${sy - 3} Z`}
                    fill="#E8C77A"
                    className={prefersReduced ? '' : 'star-pulse'}
                  />
                ))}
              </motion.g>
            )}
          </g>

          {/* Soft divider label between heart board and tray */}
          {!completed && (
            <text
              x={VB_W / 2}
              y={334}
              textAnchor="middle"
              fill="#9B758A"
              fontSize="12"
              fontWeight="700"
              opacity="0.7"
            >
              Drag the missing pieces up into the heart
            </text>
          )}

          {/* Unplaced Pieces sitting in their tidy tray slots */}
          {PIECES.filter((p) => !placed.includes(p.id) && dragging?.id !== p.id).map((p) => {
            const slot = TRAY_SLOTS[p.id];
            const anchor = PIECE_ANCHOR[p.id];
            const originX = slot.x - anchor.dx * 0.78;
            const originY = slot.y - anchor.dy * 0.78;
            const isBouncing = bounceId === p.id;

            return (
              <g
                key={`tray-${p.id}`}
                transform={`translate(${originX}, ${originY}) scale(0.78)`}
                onPointerDown={(e) => handlePieceDown(p.id, e)}
                className="cursor-grab active:cursor-grabbing"
                style={{
                  filter: isBouncing
                    ? 'drop-shadow(0 0 8px rgba(212,106,142,0.7))'
                    : 'drop-shadow(0 8px 14px rgba(86,59,87,0.18))',
                  transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <g clipPath="url(#puzzle-heart-clip)">
                  <g clipPath={`url(#piece-clip-${p.id})`}>
                    <path d={HEART_PATH} fill={p.fill} stroke="#FFF8ED" strokeWidth="3.2" />
                    <ellipse cx="-58" cy="-54" rx="34" ry="18" fill="#FFFFFF" opacity="0.22" transform="rotate(-32 -58 -54)" />
                  </g>
                </g>
              </g>
            );
          })}

          {/* Currently Dragged Piece (on top layer!) */}
          {dragging && (() => {
            const p = PIECES[dragging.id];
            return (
              <g
                transform={`translate(${dragging.x}, ${dragging.y}) scale(1.02)`}
                style={{
                  pointerEvents: 'none',
                  filter: 'drop-shadow(0 16px 26px rgba(86,59,87,0.28))',
                }}
              >
                <g clipPath="url(#puzzle-heart-clip)">
                  <g clipPath={`url(#piece-clip-${p.id})`}>
                    <path d={HEART_PATH} fill={p.fill} stroke="#E8C77A" strokeWidth="4" />
                  </g>
                </g>
              </g>
            );
          })()}
        </svg>
      </div>

      <p className="mt-3 text-center text-xs text-[#755877]">
        Works with mouse click-and-drag or touch-and-drag. Each piece snaps gently when near its spot.
      </p>
    </div>
  );
}

import { useState } from 'react';
import { ChapterHeader } from '../components/ChapterHeader';
import { FloatingParticles } from '../components/FloatingParticles';
import { MessageReveal } from '../components/MessageReveal';
import type { ChapterComponentProps } from '../data/chapters';
import { CHAPTER_MESSAGES } from '../data/messages';
import { MemoryMatchGame } from '../games/MemoryMatchGame';

export function Chapter7Memory({
  chapter,
  isCompleted,
  savedResult,
  onComplete,
  onNext,
  playSfx,
}: ChapterComponentProps) {
  const [revealed, setRevealed] = useState(isCompleted);
  const [summary, setSummary] = useState<string | undefined>(
    typeof savedResult?.meta?.moves === 'number'
      ? `Matched in ${savedResult.meta.moves} moves`
      : undefined
  );
  const msg = CHAPTER_MESSAGES['chapter-7'];

  const handleWin = (stats: { moves: number; seconds: number; stars: number }) => {
    setSummary(`Matched in ${stats.moves} moves · ${stats.seconds}s`);
    setRevealed(true);
    onComplete({
      headline: msg.headline,
      message: msg.paragraphs[0],
      score: stats.stars,
      meta: { moves: stats.moves, seconds: stats.seconds, stars: stats.stars },
    });
  };

  return (
    <section className="relative flex w-full flex-col items-center">
      <FloatingParticles theme="sparkles" density={16} />

      <div className="relative z-10 w-full">
        <ChapterHeader
          eyebrow="Chapter 07"
          title={chapter.title}
          subtitle={chapter.subtitle}
        />

        {!revealed ? (
          <MemoryMatchGame sound={playSfx} onWin={handleWin} />
        ) : (
          <MessageReveal
            accentNote={summary ?? 'All 8 pairs found'}
            headline={msg.headline}
            paragraphs={msg.paragraphs}
            ctaLabel={chapter.nextButtonLabel}
            onCta={() => {
              playSfx.playPageTurn();
              onNext();
            }}
            onReplay={() => {
              playSfx.playClick();
              setRevealed(false);
            }}
            replayLabel="Match Again"
          />
        )}
      </div>
    </section>
  );
}

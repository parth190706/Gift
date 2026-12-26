import { useState } from 'react';
import { ChapterHeader } from '../components/ChapterHeader';
import { FloatingParticles } from '../components/FloatingParticles';
import { MessageReveal } from '../components/MessageReveal';
import type { ChapterComponentProps } from '../data/chapters';
import { CHAPTER_MESSAGES } from '../data/messages';
import { HeartPuzzleGame } from '../games/HeartPuzzleGame';

export function Chapter5Puzzle({
  chapter,
  isCompleted,
  onComplete,
  onNext,
  playSfx,
}: ChapterComponentProps) {
  const [revealed, setRevealed] = useState(isCompleted);
  const msg = CHAPTER_MESSAGES['chapter-5'];

  const handleWin = () => {
    setRevealed(true);
    onComplete({
      headline: msg.headline,
      message: msg.paragraphs[0],
    });
  };

  return (
    <section className="relative flex w-full flex-col items-center">
      <FloatingParticles theme="sparkles" density={14} />

      <div className="relative z-10 w-full">
        <ChapterHeader
          eyebrow="Chapter 05"
          title={chapter.title}
          subtitle={chapter.subtitle}
        />

        {!revealed ? (
          <HeartPuzzleGame sound={playSfx} onWin={handleWin} />
        ) : (
          <MessageReveal
            accentNote="Heart puzzle complete"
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
            replayLabel="Puzzle Again"
          />
        )}
      </div>
    </section>
  );
}

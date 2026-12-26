import { useState } from 'react';
import { ChapterHeader } from '../components/ChapterHeader';
import { FloatingParticles } from '../components/FloatingParticles';
import { MessageReveal } from '../components/MessageReveal';
import type { ChapterComponentProps } from '../data/chapters';
import { CHAPTER_MESSAGES } from '../data/messages';
import { IceCreamGame } from '../games/IceCreamGame';

export function Chapter3IceCream({
  chapter,
  isCompleted,
  savedResult,
  onComplete,
  onNext,
  playSfx,
}: ChapterComponentProps) {
  const [revealed, setRevealed] = useState(isCompleted);
  const [finalScore, setFinalScore] = useState<number | undefined>(savedResult?.score);
  const msg = CHAPTER_MESSAGES['chapter-3'];

  const handleWin = (score: number) => {
    setFinalScore(score);
    setRevealed(true);
    onComplete({
      headline: msg.headline,
      message: msg.paragraphs[0],
      score,
    });
  };

  return (
    <section className="relative flex w-full flex-col items-center">
      <FloatingParticles theme="sprinkles" density={16} />

      <div className="relative z-10 w-full">
        <ChapterHeader
          eyebrow="Chapter 03"
          title={chapter.title}
          subtitle={chapter.subtitle}
        />

        {!revealed ? (
          <IceCreamGame sound={playSfx} onWin={handleWin} />
        ) : (
          <MessageReveal
            accentNote={finalScore ? `Ice creams rescued: ${finalScore}` : undefined}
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
          />
        )}
      </div>
    </section>
  );
}

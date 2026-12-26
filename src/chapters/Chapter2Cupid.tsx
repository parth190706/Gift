import { useState } from 'react';
import { ChapterHeader } from '../components/ChapterHeader';
import { FloatingParticles } from '../components/FloatingParticles';
import { MessageReveal } from '../components/MessageReveal';
import type { ChapterComponentProps } from '../data/chapters';
import { CHAPTER_MESSAGES } from '../data/messages';
import { BowArrowGame } from '../games/BowArrowGame';

export function Chapter2Cupid({
  chapter,
  isCompleted,
  savedResult,
  onComplete,
  onNext,
  playSfx,
}: ChapterComponentProps) {
  const [revealed, setRevealed] = useState(isCompleted);
  const [finalScore, setFinalScore] = useState<number | undefined>(savedResult?.score);
  const msg = CHAPTER_MESSAGES['chapter-2'];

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
      <FloatingParticles theme="hearts" density={10} />

      <div className="relative z-10 w-full">
        <ChapterHeader
          eyebrow="Chapter 02"
          title={chapter.title}
          subtitle={chapter.subtitle}
        />

        {!revealed ? (
          <BowArrowGame sound={playSfx} onWin={handleWin} />
        ) : (
          <MessageReveal
            accentNote={finalScore ? `Hearts hit: ${finalScore}` : undefined}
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

import { useState } from 'react';
import { ChapterHeader } from '../components/ChapterHeader';
import { FloatingParticles } from '../components/FloatingParticles';
import { MessageReveal } from '../components/MessageReveal';
import type { ChapterComponentProps } from '../data/chapters';
import { CHAPTER_MESSAGES } from '../data/messages';
import { FireflyGame } from '../games/FireflyGame';

export function Chapter6Fireflies({
  chapter,
  isCompleted,
  savedResult,
  onComplete,
  onNext,
  playSfx,
}: ChapterComponentProps) {
  const [revealed, setRevealed] = useState(isCompleted);
  const [score, setScore] = useState<number | undefined>(savedResult?.score);
  const msg = CHAPTER_MESSAGES['chapter-6'];

  const handleWin = (caught: number) => {
    setScore(caught);
    setRevealed(true);
    onComplete({
      headline: msg.headline,
      message: msg.paragraphs[0],
      score: caught,
    });
  };

  return (
    <section className="relative flex w-full flex-col items-center">
      <FloatingParticles theme="stars" density={22} />

      <div className="relative z-10 w-full">
        <ChapterHeader
          eyebrow="Chapter 06"
          title={chapter.title}
          subtitle={chapter.subtitle}
          darkSurface
        />

        {!revealed ? (
          <FireflyGame sound={playSfx} onWin={handleWin} />
        ) : (
          <MessageReveal
            darkSurface
            accentNote={score ? `Fireflies gathered: ${score}` : 'Jar glowing brightly'}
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
            replayLabel="Catch Again"
          />
        )}
      </div>
    </section>
  );
}

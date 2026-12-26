import { useState } from 'react';
import { ChapterHeader } from '../components/ChapterHeader';
import { FloatingParticles } from '../components/FloatingParticles';
import { MessageReveal } from '../components/MessageReveal';
import type { ChapterComponentProps } from '../data/chapters';
import { CHAPTER_MESSAGES, type WheelSegment } from '../data/messages';
import { SpinWheelGame } from '../games/SpinWheelGame';

export function Chapter1SpinWheel({
  chapter,
  isCompleted,
  savedResult,
  onComplete,
  onNext,
  playSfx,
}: ChapterComponentProps) {
  const [revealed, setRevealed] = useState(isCompleted);
  const [wishText, setWishText] = useState<string | undefined>(savedResult?.selectedWish);
  const msg = CHAPTER_MESSAGES['chapter-1'];

  const handleWin = (segment: WheelSegment) => {
    setWishText(segment.fullText);
    setRevealed(true);
    onComplete({
      headline: msg.headline,
      message: msg.paragraphs[0],
      selectedWish: segment.fullText,
    });
  };

  const handleReplay = () => {
    playSfx.playClick();
    setWishText(undefined);
    setRevealed(false);
  };

  return (
    <section className="relative flex w-full flex-col items-center">
      <FloatingParticles theme="sparkles" density={14} />

      <div className="relative z-10 w-full">
        <ChapterHeader
          eyebrow="Chapter 01"
          title={chapter.title}
          subtitle={chapter.subtitle}
        />

        {!revealed ? (
          <SpinWheelGame
            sound={playSfx}
            onWin={handleWin}
            initialWish={wishText}
          />
        ) : (
          <MessageReveal
            accentNote={wishText ? `Your wish: “${wishText}”` : undefined}
            headline={msg.headline}
            paragraphs={msg.paragraphs}
            ctaLabel={chapter.nextButtonLabel}
            onCta={() => {
              playSfx.playPageTurn();
              onNext();
            }}
            onReplay={handleReplay}
            replayLabel="Spin Again"
          />
        )}
      </div>
    </section>
  );
}

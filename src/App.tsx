import { ChapterNavigation } from './components/ChapterNavigation';
import { PageTransition } from './components/PageTransition';
import { StorybookLayout } from './components/StorybookLayout';
import { CHAPTER_REGISTRY } from './data/chapters';
import { useProgress, type ChapterCompletionPayload } from './hooks/useProgress';
import { useSound } from './hooks/useSound';

export default function App() {
  const chapters = CHAPTER_REGISTRY;
  const sound = useSound();
  const {
    currentChapter,
    currentIndex,
    completedIds,
    results,
    isCompleted,
    isUnlocked,
    completeChapter,
    goToChapter,
    goToNext,
    goToPrevious,
    resetProgress,
  } = useProgress(chapters);

  const ActiveComponent = currentChapter.component;
  const prevChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const nextChapter = currentIndex + 1 < chapters.length ? chapters[currentIndex + 1] : null;
  const currentDone = isCompleted(currentChapter.id);

  const handleComplete = (payload?: ChapterCompletionPayload) => {
    completeChapter(currentChapter.id, payload);
  };

  const handleNext = () => {
    goToNext(currentChapter.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrev = () => {
    sound.playPageTurn();
    goToPrevious(currentChapter.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectChapter = (chapterId: string) => {
    const moved = goToChapter(chapterId);
    if (moved) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isDarkTheme =
    currentChapter.theme === 'starlight' ||
    currentChapter.theme === 'midnight' ||
    currentChapter.theme === 'treasure';

  const hideFooterNav =
    currentChapter.id === 'prologue' ||
    currentChapter.id === 'final-lock' ||
    currentChapter.id === 'final-letter';

  return (
    <StorybookLayout
      chapters={chapters}
      currentChapter={currentChapter}
      completedIds={completedIds}
      isUnlocked={isUnlocked}
      onSelectChapter={handleSelectChapter}
      onResetProgress={resetProgress}
      sound={sound}
    >
      <PageTransition pageKey={currentChapter.id}>
        <div className="flex w-full flex-col items-center">
          <ActiveComponent
            chapter={currentChapter}
            isCompleted={currentDone}
            hasNextChapter={Boolean(nextChapter)}
            savedResult={results[currentChapter.id]}
            onComplete={handleComplete}
            onNext={handleNext}
            onReturnToOverview={() => handleSelectChapter(chapters[0].id)}
            playSfx={sound}
          />

          {/* Show subtle footer chapter bar on Chapters 1–7 */}
          {!hideFooterNav && (
            <ChapterNavigation
              prevChapter={prevChapter}
              nextChapter={nextChapter}
              isCurrentCompleted={currentDone}
              onPrev={handlePrev}
              onNext={() => {
                sound.playPageTurn();
                handleNext();
              }}
              darkSurface={isDarkTheme}
            />
          )}
        </div>
      </PageTransition>
    </StorybookLayout>
  );
}

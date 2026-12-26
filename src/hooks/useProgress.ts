import { useCallback, useEffect, useState } from 'react';
import type { ChapterDefinition } from '../data/chapters';

const STORAGE_KEY = 'akansha_storybook_progress_v1';

export interface ChapterCompletionPayload {
  message?: string;
  headline?: string;
  badgeText?: string;
  score?: number;
  selectedWish?: string;
  meta?: Record<string, unknown>;
}

export interface StoredProgress {
  currentChapterId: string;
  completedIds: string[];
  results: Record<string, ChapterCompletionPayload>;
}

const getDefaultProgress = (chapters: ChapterDefinition[]): StoredProgress => ({
  currentChapterId: chapters[0]?.id ?? 'prologue',
  completedIds: [],
  results: {},
});

function loadProgress(chapters: ChapterDefinition[]): StoredProgress {
  if (typeof window === 'undefined') return getDefaultProgress(chapters);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress(chapters);
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    const validIds = new Set(chapters.map((c) => c.id));
    const completedIds = Array.isArray(parsed.completedIds)
      ? parsed.completedIds.filter((id) => validIds.has(id))
      : [];
    const results =
      parsed.results && typeof parsed.results === 'object' ? parsed.results : {};
    let currentChapterId =
      typeof parsed.currentChapterId === 'string' && validIds.has(parsed.currentChapterId)
        ? parsed.currentChapterId
        : chapters[0]?.id ?? 'prologue';

    // Ensure saved currentChapterId is never beyond the first uncompleted locked chapter
    const idx = chapters.findIndex((c) => c.id === currentChapterId);
    if (idx > 0 && !completedIds.includes(chapters[idx - 1].id)) {
      const firstUncompleted = chapters.findIndex((c) => !completedIds.includes(c.id));
      currentChapterId =
        firstUncompleted === -1
          ? chapters[chapters.length - 1].id
          : chapters[firstUncompleted].id;
    }

    return { currentChapterId, completedIds, results };
  } catch {
    return getDefaultProgress(chapters);
  }
}

/**
 * Central persistent progress manager shared across ALL chapters (Part 1 & Part 2).
 * Enforces sequential chapter unlocking via localStorage.
 */
export function useProgress(chapters: ChapterDefinition[]) {
  const [progress, setProgress] = useState<StoredProgress>(() => loadProgress(chapters));

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [progress]);

  const isCompleted = useCallback(
    (chapterId: string) => progress.completedIds.includes(chapterId),
    [progress.completedIds]
  );

  const isUnlocked = useCallback(
    (chapterId: string) => {
      const idx = chapters.findIndex((c) => c.id === chapterId);
      if (idx <= 0) return true;
      // Every previous chapter must be completed to unlock this chapter
      return chapters.slice(0, idx).every((prev) => progress.completedIds.includes(prev.id));
    },
    [chapters, progress.completedIds]
  );

  const completeChapter = useCallback(
    (chapterId: string, payload?: ChapterCompletionPayload) => {
      setProgress((prev) => {
        const nextCompleted = prev.completedIds.includes(chapterId)
          ? prev.completedIds
          : [...prev.completedIds, chapterId];
        const nextResults = payload
          ? { ...prev.results, [chapterId]: { ...prev.results[chapterId], ...payload } }
          : prev.results;
        return {
          ...prev,
          completedIds: nextCompleted,
          results: nextResults,
        };
      });
    },
    []
  );

  const goToChapter = useCallback(
    (chapterId: string): boolean => {
      const idx = chapters.findIndex((c) => c.id === chapterId);
      if (idx === -1) return false;
      const unlocked =
        idx === 0 ||
        chapters.slice(0, idx).every((prev) => progress.completedIds.includes(prev.id));
      if (!unlocked) return false;
      setProgress((prev) => ({ ...prev, currentChapterId: chapterId }));
      return true;
    },
    [chapters, progress.completedIds]
  );

  const goToNext = useCallback(
    (fromChapterId: string): string | null => {
      const idx = chapters.findIndex((c) => c.id === fromChapterId);
      if (idx === -1 || idx + 1 >= chapters.length) return null;
      const next = chapters[idx + 1];
      setProgress((prev) => {
        const nextCompleted = prev.completedIds.includes(fromChapterId)
          ? prev.completedIds
          : [...prev.completedIds, fromChapterId];
        return {
          ...prev,
          completedIds: nextCompleted,
          currentChapterId: next.id,
        };
      });
      return next.id;
    },
    [chapters]
  );

  const goToPrevious = useCallback(
    (fromChapterId: string): string | null => {
      const idx = chapters.findIndex((c) => c.id === fromChapterId);
      if (idx <= 0) return null;
      const prevChapter = chapters[idx - 1];
      setProgress((prev) => ({ ...prev, currentChapterId: prevChapter.id }));
      return prevChapter.id;
    },
    [chapters]
  );

  const resetProgress = useCallback(() => {
    const fresh = getDefaultProgress(chapters);
    setProgress(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [chapters]);

  const currentIndex = Math.max(
    0,
    chapters.findIndex((c) => c.id === progress.currentChapterId)
  );
  const currentChapter = chapters[currentIndex] ?? chapters[0];

  return {
    currentChapter,
    currentIndex,
    completedIds: progress.completedIds,
    results: progress.results,
    isCompleted,
    isUnlocked,
    completeChapter,
    goToChapter,
    goToNext,
    goToPrevious,
    resetProgress,
  };
}

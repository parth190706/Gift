import { Menu, RotateCcw, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { ChapterDefinition } from '../data/chapters';
import { personalization } from '../data/personalization';
import type { SoundApi } from '../hooks/useSound';
import { ProgressIndicator } from './ProgressIndicator';
import { SoundToggle } from './SoundToggle';

interface StorybookLayoutProps {
  chapters: ChapterDefinition[];
  currentChapter: ChapterDefinition;
  completedIds: string[];
  isUnlocked: (id: string) => boolean;
  onSelectChapter: (id: string) => void;
  onResetProgress: () => void;
  sound: SoundApi;
  children: ReactNode;
}

export function StorybookLayout({
  chapters,
  currentChapter,
  completedIds,
  isUnlocked,
  onSelectChapter,
  onResetProgress,
  sound,
  children,
}: StorybookLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const darkSurface =
    currentChapter.theme === 'starlight' ||
    currentChapter.theme === 'midnight' ||
    currentChapter.theme === 'treasure';

  const bgFallback =
    currentChapter.theme === 'starlight'
      ? 'bg-[#2C1F3B] text-[#FFF8ED]'
      : currentChapter.theme === 'midnight'
      ? 'bg-[#1E142D] text-[#FFF8ED]'
      : currentChapter.theme === 'treasure'
      ? 'bg-[#3A2034] text-[#FFF8ED]'
      : currentChapter.theme === 'strawberry'
      ? 'bg-[#FFF3F6] text-[#3E2A3F]'
      : 'bg-[#FFF8ED] text-[#3E2A3F]';

  return (
    <div className={`relative min-h-screen w-full overflow-x-hidden transition-colors duration-500 ${bgFallback}`}>
      {/* Full-bleed illustrated watercolor backdrop with safe CSS fallback */}
      {currentChapter.backgroundImage && (
        <img
          src={currentChapter.backgroundImage}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-90 transition-opacity duration-700"
        />
      )}

      {/* Subtle readability wash for light chapters or vignette for dark chapters */}
      {currentChapter.theme === 'starlight' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 48%, rgba(44,31,59,0.94) 0%, rgba(44,31,59,0.72) 40%, rgba(44,31,59,0.28) 78%)',
          }}
        />
      ) : currentChapter.theme === 'treasure' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 44%, rgba(74,41,69,0.52) 0%, rgba(56,28,50,0.74) 55%, rgba(36,18,34,0.88) 100%)',
          }}
        />
      ) : currentChapter.theme === 'midnight' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(28,18,46,0.48) 0%, rgba(28,18,46,0.26) 50%, rgba(24,14,38,0.52) 100%)',
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,248,237,0.34) 0%, rgba(255,248,237,0.16) 50%, rgba(255,248,237,0.32) 100%)',
          }}
        />
      )}

      {/* Clean 3-Zone Top Bar */}
      <header
        className={`sticky top-0 z-40 w-full transition-colors duration-300 backdrop-blur-md ${
          darkSurface
            ? 'border-b border-white/10 bg-[#271B36]/65 text-[#FFF8ED]'
            : 'border-b border-[#563B57]/10 bg-[#FFF8ED]/72 text-[#3E2A3F]'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onSelectChapter(chapters[0].id);
            }}
            className="font-display text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EFA9C3] rounded-md cursor-pointer"
          >
            {personalization.websiteTitle}
          </button>

          {/* Zone 2: Desktop chapter links */}
          <div className="hidden lg:flex items-center justify-center">
            <ProgressIndicator
              chapters={chapters}
              currentChapterId={currentChapter.id}
              completedIds={completedIds}
              isUnlocked={isUnlocked}
              onSelect={(id) => {
                sound.playPageTurn();
                onSelectChapter(id);
              }}
              darkSurface={darkSurface}
            />
          </div>

          {/* Zone 3: Sound controls + mobile menu */}
          <div className="flex items-center gap-2 shrink-0">
            <SoundToggle sound={sound} darkSurface={darkSurface} />
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setDrawerOpen((v) => !v);
                setConfirmReset(false);
              }}
              aria-label="Open chapter list"
              className={`flex h-9 w-9 items-center justify-center rounded-full lg:hidden transition-colors cursor-pointer ${
                darkSurface ? 'hover:bg-white/10 text-[#FFF8ED]' : 'hover:bg-[#563B57]/8 text-[#563B57]'
              }`}
            >
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Chapter Drawer */}
        {drawerOpen && (
          <div
            className={`lg:hidden border-t px-4 py-4 ${
              darkSurface
                ? 'border-white/10 bg-[#271B36]/96 text-[#FFF8ED]'
                : 'border-[#563B57]/10 bg-[#FFF8ED]/98 text-[#3E2A3F]'
            }`}
          >
            <div className="flex flex-col gap-1.5">
              {chapters.map((ch) => {
                const unlocked = isUnlocked(ch.id);
                const done = completedIds.includes(ch.id);
                const active = ch.id === currentChapter.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      if (!unlocked) return;
                      sound.playPageTurn();
                      onSelectChapter(ch.id);
                      setDrawerOpen(false);
                    }}
                    className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-left text-sm font-semibold transition-colors ${
                      !unlocked
                        ? 'opacity-40 cursor-not-allowed'
                        : active
                        ? darkSurface
                          ? 'bg-[#E8C77A]/20 text-[#FFF8ED]'
                          : 'bg-[#F8C8DC]/60 text-[#3E2A3F]'
                        : darkSurface
                        ? 'hover:bg-white/10'
                        : 'hover:bg-[#563B57]/6'
                    }`}
                  >
                    <span>
                      {ch.code ? `${ch.code} · ` : ''}
                      {ch.navLabel}
                    </span>
                    <span className="text-xs opacity-75">
                      {!unlocked ? 'Locked' : done ? 'Done' : active ? 'Current' : 'Open'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 border-t border-current/10 pt-3">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Start over from the beginning</span>
                </button>
              ) : (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span>Reset all progress?</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                        setDrawerOpen(false);
                      }}
                      className="rounded-full bg-[#B34D70] px-3 py-1 font-bold text-white cursor-pointer"
                    >
                      Yes, reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-full px-3 py-1 font-semibold opacity-75 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Stage */}
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col items-center px-4 py-8 sm:px-6 sm:py-10">
        {children}

        {/* Quiet Storybook Footer */}
        <footer
          className={`mt-auto pt-12 pb-2 text-center text-xs ${
            darkSurface ? 'text-[#DCD0FF]/60' : 'text-[#755877]/75'
          }`}
        >
          <span>{personalization.tagline}</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>
            Progress: {completedIds.length} / {chapters.length}
          </span>
          {completedIds.length > 0 && (
            <>
              <span className="mx-2" aria-hidden="true">·</span>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="underline decoration-dotted underline-offset-2 hover:opacity-100 cursor-pointer"
                >
                  Restart story
                </button>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="font-bold underline cursor-pointer"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="opacity-80 cursor-pointer"
                  >
                    Cancel
                  </button>
                </span>
              )}
            </>
          )}
        </footer>
      </main>
    </div>
  );
}

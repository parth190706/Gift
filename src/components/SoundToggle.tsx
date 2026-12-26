import { Music, Volume2, VolumeX } from 'lucide-react';
import type { SoundApi } from '../hooks/useSound';

interface SoundToggleProps {
  sound: SoundApi;
  darkSurface?: boolean;
}

export function SoundToggle({ sound, darkSurface = false }: SoundToggleProps) {
  const baseBtn = darkSurface
    ? 'text-[#FFF8ED]/85 hover:text-[#FFF8ED] hover:bg-white/10 focus-visible:ring-[#E8C77A]'
    : 'text-[#563B57]/80 hover:text-[#563B57] hover:bg-[#563B57]/8 focus-visible:ring-[#EFA9C3]';

  const activeMusic = darkSurface
    ? 'bg-[#E8C77A]/20 text-[#FFE8A3]'
    : 'bg-[#F8C8DC]/60 text-[#563B57]';

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => {
          sound.toggleMusic();
        }}
        aria-label={sound.musicEnabled ? 'Mute background music' : 'Play ambient music'}
        title={sound.musicEnabled ? 'Pause ambient music' : 'Play soft music box'}
        className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${
          sound.musicEnabled ? activeMusic : baseBtn
        }`}
      >
        <Music className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={sound.toggleSfx}
        aria-label={sound.sfxEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
        title={sound.sfxEnabled ? 'Sound effects on' : 'Sound effects muted'}
        className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${baseBtn}`}
      >
        {sound.sfxEnabled ? (
          <Volume2 className="h-4 w-4" />
        ) : (
          <VolumeX className="h-4 w-4 opacity-60" />
        )}
      </button>
    </div>
  );
}

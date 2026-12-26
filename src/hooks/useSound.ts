import { useCallback, useEffect, useRef, useState } from 'react';

export interface SoundApi {
  sfxEnabled: boolean;
  musicEnabled: boolean;
  toggleSfx: () => void;
  toggleMusic: () => void;
  playClick: () => void;
  playPageTurn: () => void;
  playTick: () => void;
  playSparkle: () => void;
  playArrowShoot: () => void;
  playHeartHit: () => void;
  playCatch: () => void;
  playGoldenCatch: () => void;
  playStarConnect: (step?: number) => void;
  playError: () => void;
  playWin: () => void;
}

const MUSIC_BOX_NOTES = [
  523.25, 659.25, 783.99, 987.77,
  880.0, 659.25, 783.99, 587.33,
  523.25, 659.25, 783.99, 1046.5,
  987.77, 880.0, 783.99, 659.25,
];

/**
 * Lightweight Web Audio synthesizer for UI chimes, game SFX,
 * and an optional soft music-box melody (OFF by default).
 */
export function useSound(): SoundApi {
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const musicTimerRef = useRef<number | null>(null);
  const noteIdxRef = useRef(0);

  const ensureContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    try {
      if (!ctxRef.current) {
        const AudioCtx =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        ctxRef.current = new AudioCtx();
      }
      if (ctxRef.current.state === 'suspended') {
        void ctxRef.current.resume();
      }
      return ctxRef.current;
    } catch {
      return null;
    }
  }, []);

  const tone = useCallback(
    (
      freq: number,
      duration: number,
      type: OscillatorType = 'sine',
      volume = 0.06,
      delay = 0,
      endFreq?: number
    ) => {
      if (!sfxEnabled) return;
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.02, duration * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },
    [ensureContext, sfxEnabled]
  );

  // Ambient music-box loop (only runs when explicitly enabled)
  useEffect(() => {
    if (!musicEnabled) {
      if (musicTimerRef.current !== null) {
        window.clearInterval(musicTimerRef.current);
        musicTimerRef.current = null;
      }
      return;
    }

    const playNote = () => {
      const ctx = ensureContext();
      if (!ctx) return;
      const freq = MUSIC_BOX_NOTES[noteIdxRef.current % MUSIC_BOX_NOTES.length];
      noteIdxRef.current += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(freq * 2, now);

      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.18, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.028, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

      osc.connect(gain);
      harmonic.connect(hGain);
      hGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 1.45);
      harmonic.stop(now + 1.45);
    };

    playNote();
    musicTimerRef.current = window.setInterval(playNote, 680);

    return () => {
      if (musicTimerRef.current !== null) {
        window.clearInterval(musicTimerRef.current);
        musicTimerRef.current = null;
      }
    };
  }, [ensureContext, musicEnabled]);

  const toggleSfx = useCallback(() => {
    setSfxEnabled((prev) => !prev);
  }, []);

  const toggleMusic = useCallback(() => {
    ensureContext();
    setMusicEnabled((prev) => !prev);
  }, [ensureContext]);

  const playClick = useCallback(() => {
    tone(660, 0.09, 'sine', 0.045, 0, 740);
  }, [tone]);

  const playPageTurn = useCallback(() => {
    tone(440, 0.16, 'triangle', 0.03, 0, 587.33);
    tone(659.25, 0.22, 'sine', 0.025, 0.07, 783.99);
  }, [tone]);

  const playTick = useCallback(() => {
    tone(880, 0.04, 'triangle', 0.035, 0, 520);
  }, [tone]);

  const playSparkle = useCallback(() => {
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
      tone(f, 0.28, 'sine', 0.035, i * 0.055);
    });
  }, [tone]);

  const playArrowShoot = useCallback(() => {
    tone(520, 0.14, 'triangle', 0.05, 0, 190);
  }, [tone]);

  const playHeartHit = useCallback(() => {
    tone(659.25, 0.18, 'sine', 0.06, 0, 880);
    tone(987.77, 0.28, 'triangle', 0.05, 0.06, 1318.5);
  }, [tone]);

  const playCatch = useCallback(() => {
    tone(523.25, 0.12, 'sine', 0.055, 0, 783.99);
  }, [tone]);

  const playGoldenCatch = useCallback(() => {
    [659.25, 880, 1046.5, 1318.5].forEach((f, i) => {
      tone(f, 0.24, 'sine', 0.05, i * 0.045);
    });
  }, [tone]);

  const playStarConnect = useCallback(
    (step = 0) => {
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
      const base = pentatonic[step % pentatonic.length];
      tone(base, 0.34, 'sine', 0.05, 0);
      tone(base * 1.5, 0.22, 'triangle', 0.025, 0.04);
    },
    [tone]
  );

  const playError = useCallback(() => {
    tone(240, 0.16, 'triangle', 0.045, 0, 180);
  }, [tone]);

  const playWin = useCallback(() => {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((f, i) => {
      tone(f, 0.55, 'sine', 0.05, i * 0.075);
    });
  }, [tone]);

  return {
    sfxEnabled,
    musicEnabled,
    toggleSfx,
    toggleMusic,
    playClick,
    playPageTurn,
    playTick,
    playSparkle,
    playArrowShoot,
    playHeartHit,
    playCatch,
    playGoldenCatch,
    playStarConnect,
    playError,
    playWin,
  };
}

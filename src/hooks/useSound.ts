import { useState, useEffect, useRef, useCallback } from 'react';
import { getNotificationPreferences, saveNotificationPreferences } from '../lib/notifications';

export type SoundName =
  | 'correct-answer'
  | 'wrong-answer'
  | 'xp-earn'
  | 'level-up'
  | 'achievement-unlock'
  | 'lesson-complete'
  | 'streak-saved';

interface SoundPreferences {
  enabled: boolean;
  volume: number; // 0-1
}

const DEFAULT_PREFERENCES: SoundPreferences = {
  enabled: true,
  volume: 0.7,
};

const SOUND_FILES: Record<SoundName, string> = {
  'correct-answer': '/sounds/correct-answer.mp3',
  'wrong-answer': '/sounds/wrong-answer.mp3',
  'xp-earn': '/sounds/xp-earn.mp3',
  'level-up': '/sounds/level-up.mp3',
  'achievement-unlock': '/sounds/achievement-unlock.mp3',
  'lesson-complete': '/sounds/lesson-complete.mp3',
  'streak-saved': '/sounds/streak-saved.mp3',
};

interface UseSoundReturn {
  playSound: (soundName: SoundName) => Promise<void>;
  isEnabled: boolean;
  volume: number;
  setEnabled: (enabled: boolean) => void;
  setVolume: (volume: number) => void;
  preloadSounds: () => Promise<void>;
}

export function useSound(): UseSoundReturn {
  const [preferences, setPreferences] = useState<SoundPreferences>(() => {
    const stored = localStorage.getItem('soundPreferences');
    if (stored) {
      try {
        return { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) };
      } catch {
        return DEFAULT_PREFERENCES;
      }
    }
    return DEFAULT_PREFERENCES;
  });

  const audioCache = useRef<Map<SoundName, HTMLAudioElement>>(new Map());
  const isPreloaded = useRef(false);

  // Preload all sounds
  const preloadSounds = useCallback(async () => {
    if (isPreloaded.current) return;

    const promises = Object.entries(SOUND_FILES).map(async ([name, path]) => {
      try {
        const audio = new Audio(path);
        audio.volume = preferences.volume;
        audio.preload = 'auto';
        await audio.load();
        audioCache.current.set(name as SoundName, audio);
      } catch (error) {
        console.warn(`Failed to preload sound ${name}:`, error);
      }
    });

    await Promise.all(promises);
    isPreloaded.current = true;
  }, [preferences.volume]);

  // Play sound
  const playSound = useCallback(
    async (soundName: SoundName): Promise<void> => {
      if (!preferences.enabled) return;

      try {
        // Get or create audio element
        let audio = audioCache.current.get(soundName);
        
        if (!audio) {
          const path = SOUND_FILES[soundName];
          audio = new Audio(path);
          audio.volume = preferences.volume;
          audioCache.current.set(soundName, audio);
        } else {
          // Reset audio to start
          audio.currentTime = 0;
        }

        // Play sound
        audio.volume = preferences.volume;
        await audio.play().catch((error) => {
          console.warn(`Failed to play sound ${soundName}:`, error);
        });
      } catch (error) {
        console.warn(`Error playing sound ${soundName}:`, error);
      }
    },
    [preferences.enabled, preferences.volume]
  );

  const setEnabled = useCallback((enabled: boolean) => {
    const newPrefs = { ...preferences, enabled };
    setPreferences(newPrefs);
    localStorage.setItem('soundPreferences', JSON.stringify(newPrefs));
  }, [preferences]);

  const setVolume = useCallback((volume: number) => {
    const newPrefs = { ...preferences, volume: Math.max(0, Math.min(1, volume)) };
    setPreferences(newPrefs);
    localStorage.setItem('soundPreferences', JSON.stringify(newPrefs));
    
    // Update volume for all cached audio
    audioCache.current.forEach((audio) => {
      audio.volume = newPrefs.volume;
    });
  }, [preferences]);

  // Preload on mount
  useEffect(() => {
    preloadSounds();
  }, [preloadSounds]);

  return {
    playSound,
    isEnabled: preferences.enabled,
    volume: preferences.volume,
    setEnabled,
    setVolume,
    preloadSounds,
  };
}


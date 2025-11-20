import { useEffect } from 'react';
import {
  scheduleStreakSaver,
  scheduleDailyChallenge,
  getNotificationPreferences,
  hasNotificationPermission,
} from '../lib/notifications';
import { useAuth } from './useAuth';
import { useStreak } from './useStreak';
import { useLeagues } from './useLeagues';

/**
 * Hook to automatically schedule notifications based on user preferences
 */
export function useNotificationScheduler() {
  const { profile } = useAuth();
  const { streakStatus } = useStreak(profile);
  const { leagueStatus } = useLeagues(profile);

  useEffect(() => {
    if (!profile || !hasNotificationPermission()) return;

    const prefs = getNotificationPreferences();
    if (!prefs.enabled) return;

    // Schedule streak saver notification
    if (prefs.streakSaver && streakStatus.count > 0) {
      scheduleStreakSaver(streakStatus.count, prefs.streakSaverTime);
    }

    // Schedule daily challenge notification (at noon)
    if (prefs.dailyChallenge) {
      scheduleDailyChallenge('12:00');
    }

    // Schedule league update notification (Sunday evening)
    if (prefs.leagueUpdate && leagueStatus) {
      const today = new Date();
      if (today.getDay() === 0) {
        // Sunday
        scheduleDailyChallenge('20:00'); // Reuse function, will be league-specific later
      }
    }
  }, [profile, streakStatus, leagueStatus]);
}


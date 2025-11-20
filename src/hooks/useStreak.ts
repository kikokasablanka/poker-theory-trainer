import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import {
  calculateStreak,
  isStreakFrozen,
  getNextMilestone,
  checkMilestoneReached,
  getDaysUntilReset,
  type StreakStatus,
  type Milestone,
} from '../lib/streakUtils';
import type { User } from '../types/database';

interface UseStreakReturn {
  streakStatus: StreakStatus;
  nextMilestone: Milestone | null;
  updateStreak: (completedToday?: boolean) => Promise<{
    success: boolean;
    newStreak: number;
    milestoneReached: Milestone | null;
  }>;
  checkStreakReset: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export function useStreak(user: User | null): UseStreakReturn {
  const [streakStatus, setStreakStatus] = useState<StreakStatus>({
    active: false,
    count: 0,
    lastUpdate: null,
    frozen: false,
    daysUntilReset: 0,
  });
  const [nextMilestone, setNextMilestone] = useState<Milestone | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get streak status from user data
  const getStreakStatus = useCallback(
    (userData: User | null): StreakStatus => {
      if (!userData) {
        return {
          active: false,
          count: 0,
          lastUpdate: null,
          frozen: false,
          daysUntilReset: 0,
        };
      }

      const lastUpdate = userData.streak_last_updated
        ? new Date(userData.streak_last_updated)
        : null;

      const frozen = isStreakFrozen(userData);
      const daysUntilReset = getDaysUntilReset(userData.streak_last_updated);

      return {
        active: userData.streak_count > 0,
        count: userData.streak_count,
        lastUpdate,
        frozen,
        daysUntilReset,
      };
    },
    []
  );

  // Initialize streak status
  useEffect(() => {
    if (user) {
      const status = getStreakStatus(user);
      setStreakStatus(status);
      setNextMilestone(getNextMilestone(status.count));
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, [user, getStreakStatus]);

  // Check if streak should be reset on app load
  const checkStreakReset = useCallback(async () => {
    if (!user) return;

    try {
      const lastUpdate = user.streak_last_updated
        ? new Date(user.streak_last_updated)
        : null;

      const { shouldReset } = calculateStreak(
        user.streak_last_updated,
        false
      );

      if (shouldReset && !isStreakFrozen(user)) {
        // Reset streak in database
        const { error: updateError } = await supabase
          .from('users')
          .update({
            streak_count: 0,
            streak_last_updated: null,
          })
          .eq('id', user.id);

        if (updateError) throw updateError;

        // Update local state
        setStreakStatus({
          active: false,
          count: 0,
          lastUpdate: null,
          frozen: false,
          daysUntilReset: 0,
        });
        setNextMilestone(getNextMilestone(0));
      } else if (shouldReset && isStreakFrozen(user)) {
        // Streak is frozen, don't reset but mark as used
        // In a full implementation, you'd deduct a freeze item here
      }
    } catch (err: any) {
      console.error('Error checking streak reset:', err);
      setError(err.message);
    }
  }, [user]);

  // Update streak when lesson is completed
  const updateStreak = useCallback(
    async (completedToday: boolean = true) => {
      if (!user) {
        return {
          success: false,
          newStreak: 0,
          milestoneReached: null,
        };
      }

      try {
        setIsLoading(true);
        setError(null);

        const previousStreak = user.streak_count;
        const { shouldIncrement, shouldReset } = calculateStreak(
          user.streak_last_updated,
          completedToday
        );

        let newStreak = previousStreak;

        if (shouldReset && !isStreakFrozen(user)) {
          // Reset streak
          newStreak = completedToday ? 1 : 0;
        } else if (shouldIncrement) {
          // Increment streak
          newStreak = previousStreak + 1;
        } else if (completedToday && previousStreak === 0) {
          // Start new streak
          newStreak = 1;
        }

        // Update in database
        const now = new Date().toISOString();
        const { error: updateError } = await supabase
          .from('users')
          .update({
            streak_count: newStreak,
            streak_last_updated: completedToday ? now : user.streak_last_updated,
          })
          .eq('id', user.id);

        if (updateError) throw updateError;

        // Check for milestone
        const milestoneReached = checkMilestoneReached(previousStreak, newStreak);

        // Update local state
        const updatedStatus = getStreakStatus({
          ...user,
          streak_count: newStreak,
          streak_last_updated: completedToday ? now : user.streak_last_updated,
        });
        setStreakStatus(updatedStatus);
        setNextMilestone(getNextMilestone(newStreak));

        setIsLoading(false);

        return {
          success: true,
          newStreak,
          milestoneReached,
        };
      } catch (err: any) {
        console.error('Error updating streak:', err);
        setError(err.message);
        setIsLoading(false);
        return {
          success: false,
          newStreak: user.streak_count,
          milestoneReached: null,
        };
      }
    },
    [user, getStreakStatus]
  );

  // Check streak reset on mount
  useEffect(() => {
    if (user) {
      checkStreakReset();
    }
  }, [user, checkStreakReset]);

  return {
    streakStatus,
    nextMilestone,
    updateStreak,
    checkStreakReset,
    isLoading,
    error,
  };
}


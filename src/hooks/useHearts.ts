import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import {
  calculateRegeneratedHearts,
  calculateNextHeartTime,
  getTimeUntilNextHeart,
  MAX_HEARTS,
  GEMS_PER_HEART_REFILL,
  canTakeLesson,
} from '../lib/heartsUtils';
import type { HeartsStatus, RefillMethod } from '../types/hearts';
import type { User, UserStat } from '../types/database';

interface UseHeartsReturn {
  heartsStatus: HeartsStatus;
  loseHeart: () => Promise<{ success: boolean; newCount: number }>;
  regenerateHearts: () => Promise<{ success: boolean; newCount: number }>;
  refillHearts: (method: RefillMethod) => Promise<{ success: boolean; message?: string }>;
  getCurrentHearts: () => Promise<number>;
  isLoading: boolean;
  error: string | null;
}

// Check if user is Pro (simplified - in production, check subscription status)
function isProUser(user: User | null): boolean {
  // For now, we'll check if user has a 'pro' field or subscription
  // In production, this would check a subscription table
  return false; // Default to false, can be extended
}

export function useHearts(user: User | null): UseHeartsReturn {
  const [heartsStatus, setHeartsStatus] = useState<HeartsStatus>({
    currentHearts: MAX_HEARTS,
    maxHearts: MAX_HEARTS,
    nextHeartTime: null,
    timeUntilNextHeart: 0,
    isPro: false,
    canTakeLesson: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userStats, setUserStats] = useState<UserStat | null>(null);

  // Fetch user stats
  const fetchUserStats = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    try {
      const { data, error: fetchError } = await supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        // PGRST116 is "not found" - we'll create stats if they don't exist
        throw fetchError;
      }

      if (!data) {
        // Create initial user stats
        const { data: newStats, error: createError } = await supabase
          .from('user_stats')
          .insert({
            user_id: user.id,
            hearts: MAX_HEARTS,
            hearts_last_updated: new Date().toISOString(),
            daily_challenge_completed: false,
          })
          .select()
          .single();

        if (createError) throw createError;
        setUserStats(newStats);
      } else {
        setUserStats(data);
      }
    } catch (err: any) {
      console.error('Error fetching user stats:', err);
      setError(err.message);
    }
  }, [user]);

  // Initialize hearts status
  useEffect(() => {
    if (user && userStats) {
      const isPro = isProUser(user);
      const regeneratedHearts = calculateRegeneratedHearts(
        userStats.hearts_last_updated,
        userStats.hearts
      );

      // Update hearts if they've regenerated
      if (regeneratedHearts !== userStats.hearts) {
        const now = new Date().toISOString();
        supabase
          .from('user_stats')
          .update({
            hearts: regeneratedHearts,
            hearts_last_updated: now,
          })
          .eq('user_id', user.id)
          .then(() => {
            setUserStats({ ...userStats, hearts: regeneratedHearts, hearts_last_updated: now });
          });
      }

      const nextHeartTime = calculateNextHeartTime(
        userStats.hearts_last_updated,
        regeneratedHearts
      );
      const timeUntilNext = getTimeUntilNextHeart(
        userStats.hearts_last_updated,
        regeneratedHearts
      );

      setHeartsStatus({
        currentHearts: regeneratedHearts,
        maxHearts: MAX_HEARTS,
        nextHeartTime,
        timeUntilNextHeart: timeUntilNext,
        isPro,
        canTakeLesson: canTakeLesson(regeneratedHearts, isPro),
      });

      setIsLoading(false);
    } else if (user) {
      fetchUserStats();
    } else {
      setIsLoading(false);
    }
  }, [user, userStats, fetchUserStats]);

  // Update timer every second
  useEffect(() => {
    if (!userStats || heartsStatus.currentHearts >= MAX_HEARTS) {
      return;
    }

    const interval = setInterval(() => {
      const timeUntilNext = getTimeUntilNextHeart(
        userStats.hearts_last_updated,
        heartsStatus.currentHearts
      );

      if (timeUntilNext <= 0) {
        // Heart should have regenerated, refresh
        regenerateHearts();
      } else {
        setHeartsStatus((prev) => ({
          ...prev,
          timeUntilNextHeart: timeUntilNext,
          nextHeartTime: calculateNextHeartTime(
            userStats.hearts_last_updated,
            heartsStatus.currentHearts
          ),
        }));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [userStats, heartsStatus.currentHearts]);

  // Get current hearts count
  const getCurrentHearts = useCallback(async (): Promise<number> => {
    if (!user) return 0;

    try {
      const { data, error: fetchError } = await supabase
        .from('user_stats')
        .select('hearts, hearts_last_updated')
        .eq('user_id', user.id)
        .single();

      if (fetchError) throw fetchError;

      const regenerated = calculateRegeneratedHearts(
        data.hearts_last_updated,
        data.hearts
      );

      return regenerated;
    } catch (err: any) {
      console.error('Error getting current hearts:', err);
      return 0;
    }
  }, [user]);

  // Lose a heart
  const loseHeart = useCallback(async () => {
    if (!user || !userStats) {
      return { success: false, newCount: 0 };
    }

    if (isProUser(user)) {
      // Pro users don't lose hearts
      return { success: true, newCount: MAX_HEARTS };
    }

    try {
      setIsLoading(true);
      setError(null);

      const newCount = Math.max(0, heartsStatus.currentHearts - 1);
      const now = new Date().toISOString();

      const { error: updateError } = await supabase
        .from('user_stats')
        .update({
          hearts: newCount,
          hearts_last_updated: now,
        })
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      const updatedStats = { ...userStats, hearts: newCount, hearts_last_updated: now };
      setUserStats(updatedStats);

      const nextHeartTime = calculateNextHeartTime(now, newCount);
      const timeUntilNext = getTimeUntilNextHeart(now, newCount);

      setHeartsStatus({
        ...heartsStatus,
        currentHearts: newCount,
        nextHeartTime,
        timeUntilNextHeart: timeUntilNext,
        canTakeLesson: canTakeLesson(newCount, false),
      });

      setIsLoading(false);
      return { success: true, newCount };
    } catch (err: any) {
      console.error('Error losing heart:', err);
      setError(err.message);
      setIsLoading(false);
      return { success: false, newCount: heartsStatus.currentHearts };
    }
  }, [user, userStats, heartsStatus]);

  // Regenerate hearts (check and update)
  const regenerateHearts = useCallback(async () => {
    if (!user || !userStats) {
      return { success: false, newCount: 0 };
    }

    try {
      const regenerated = calculateRegeneratedHearts(
        userStats.hearts_last_updated,
        userStats.hearts
      );

      if (regenerated === userStats.hearts) {
        return { success: true, newCount: userStats.hearts };
      }

      const now = new Date().toISOString();
      const { error: updateError } = await supabase
        .from('user_stats')
        .update({
          hearts: regenerated,
          hearts_last_updated: now,
        })
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      const updatedStats = { ...userStats, hearts: regenerated, hearts_last_updated: now };
      setUserStats(updatedStats);

      const nextHeartTime = calculateNextHeartTime(now, regenerated);
      const timeUntilNext = getTimeUntilNextHeart(now, regenerated);

      setHeartsStatus({
        ...heartsStatus,
        currentHearts: regenerated,
        nextHeartTime,
        timeUntilNextHeart: timeUntilNext,
        canTakeLesson: canTakeLesson(regenerated, isProUser(user)),
      });

      return { success: true, newCount: regenerated };
    } catch (err: any) {
      console.error('Error regenerating hearts:', err);
      return { success: false, newCount: userStats?.hearts || 0 };
    }
  }, [user, userStats, heartsStatus]);

  // Refill hearts with gems or Pro
  const refillHearts = useCallback(
    async (method: RefillMethod) => {
      if (!user || !userStats) {
        return { success: false, message: 'User not found' };
      }

      try {
        setIsLoading(true);
        setError(null);

        if (method === 'gems') {
          // Check if user has enough gems
          if (user.gems < GEMS_PER_HEART_REFILL) {
            return {
              success: false,
              message: `Not enough gems. Need ${GEMS_PER_HEART_REFILL}, have ${user.gems}`,
            };
          }

          // Deduct gems and refill hearts
          const { error: gemsError } = await supabase
            .from('users')
            .update({ gems: user.gems - GEMS_PER_HEART_REFILL })
            .eq('id', user.id);

          if (gemsError) throw gemsError;

          const { error: heartsError } = await supabase
            .from('user_stats')
            .update({
              hearts: MAX_HEARTS,
              hearts_last_updated: new Date().toISOString(),
            })
            .eq('user_id', user.id);

          if (heartsError) throw heartsError;

          const updatedStats = {
            ...userStats,
            hearts: MAX_HEARTS,
            hearts_last_updated: new Date().toISOString(),
          };
          setUserStats(updatedStats);

          setHeartsStatus({
            ...heartsStatus,
            currentHearts: MAX_HEARTS,
            nextHeartTime: null,
            timeUntilNextHeart: 0,
            canTakeLesson: true,
          });

          setIsLoading(false);
          return { success: true, message: 'Hearts refilled!' };
        } else if (method === 'pro') {
          // In production, this would handle subscription upgrade
          return {
            success: false,
            message: 'Pro upgrade not yet implemented',
          };
        }

        return { success: false, message: 'Invalid refill method' };
      } catch (err: any) {
        console.error('Error refilling hearts:', err);
        setError(err.message);
        setIsLoading(false);
        return { success: false, message: err.message };
      }
    },
    [user, userStats, heartsStatus]
  );

  return {
    heartsStatus,
    loseHeart,
    regenerateHearts,
    refillHearts,
    getCurrentHearts,
    isLoading,
    error,
  };
}


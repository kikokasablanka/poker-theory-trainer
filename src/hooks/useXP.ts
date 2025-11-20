import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { getXPStatus, getXPAmount, calculateLevel } from '../lib/xpUtils';
import type { XPStatus, XPAward, XPReason, XPSource } from '../types/xp';
import type { User } from '../types/database';

interface UseXPReturn {
  xpStatus: XPStatus;
  addXP: (amount: number, reason: XPReason, source?: XPSource) => Promise<{
    success: boolean;
    newTotalXP: number;
    newLevel: number;
    leveledUp: boolean;
    award: XPAward | null;
  }>;
  awardXP: (
    lessonId: string,
    score: number,
    perfect: boolean
  ) => Promise<{
    success: boolean;
    xpAwarded: number;
    leveledUp: boolean;
    award: XPAward | null;
  }>;
  isLoading: boolean;
  error: string | null;
  recentAward: XPAward | null;
}

export function useXP(user: User | null): UseXPReturn {
  const [xpStatus, setXPStatus] = useState<XPStatus>({
    totalXP: 0,
    currentLevel: 1,
    xpForCurrentLevel: 0,
    xpForNextLevel: 50,
    xpProgress: 0,
    xpRemaining: 50,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recentAward, setRecentAward] = useState<XPAward | null>(null);

  // Initialize XP status from user data
  useEffect(() => {
    if (user) {
      const status = getXPStatus(user.total_xp);
      setXPStatus(status);
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, [user]);

  // Add XP with reason and optional source
  const addXP = useCallback(
    async (
      amount: number,
      reason: XPReason,
      source?: XPSource
    ): Promise<{
      success: boolean;
      newTotalXP: number;
      newLevel: number;
      leveledUp: boolean;
      award: XPAward | null;
    }> => {
      if (!user) {
        return {
          success: false,
          newTotalXP: 0,
          newLevel: 1,
          leveledUp: false,
          award: null,
        };
      }

      try {
        setIsLoading(true);
        setError(null);

        const previousLevel = xpStatus.currentLevel;
        const newTotalXP = user.total_xp + amount;
        const newLevel = calculateLevel(newTotalXP);
        const leveledUp = newLevel > previousLevel;

        // Update in database
        const { error: updateError } = await supabase
          .from('users')
          .update({ total_xp: newTotalXP })
          .eq('id', user.id);

        if (updateError) throw updateError;

        // Update local state
        const newStatus = getXPStatus(newTotalXP);
        setXPStatus(newStatus);

        const award: XPAward = {
          amount,
          reason,
          timestamp: new Date(),
        };

        // Set recent award for animation
        setRecentAward(award);
        setTimeout(() => {
          setRecentAward(null);
        }, 2000);

        setIsLoading(false);

        return {
          success: true,
          newTotalXP,
          newLevel,
          leveledUp,
          award,
        };
      } catch (err: any) {
        console.error('Error adding XP:', err);
        setError(err.message);
        setIsLoading(false);
        return {
          success: false,
          newTotalXP: user.total_xp,
          newLevel: xpStatus.currentLevel,
          leveledUp: false,
          award: null,
        };
      }
    },
    [user, xpStatus.currentLevel]
  );

  // Award XP for lesson completion
  const awardXP = useCallback(
    async (
      lessonId: string,
      score: number,
      perfect: boolean
    ): Promise<{
      success: boolean;
      xpAwarded: number;
      leveledUp: boolean;
    }> => {
      if (!user) {
        return {
          success: false,
          xpAwarded: 0,
          leveledUp: false,
        };
      }

      const xpAmount = getXPAmount(perfect ? 'lesson_perfect' : 'lesson_complete', {
        score,
        perfect,
      });

      const result = await addXP(xpAmount, perfect ? 'lesson_perfect' : 'lesson_complete', {
        lessonId,
        score,
        perfect,
      });

      return {
        success: result.success,
        xpAwarded: xpAmount,
        leveledUp: result.leveledUp,
        award: result.award,
      };
    },
    [user, addXP]
  );

  return {
    xpStatus,
    addXP,
    awardXP,
    isLoading,
    error,
    recentAward,
  };
}


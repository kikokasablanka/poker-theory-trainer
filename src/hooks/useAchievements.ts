import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import achievementsData from '../data/achievements.json';
import { useGems } from './useGems';
import type { Achievement, AchievementProgress, UserAchievement } from '../types/achievements';
import type { User } from '../types/database';

interface UseAchievementsReturn {
  achievements: Achievement[];
  userAchievements: Set<string>;
  achievementProgress: Record<string, AchievementProgress>;
  checkAchievements: (event: AchievementCheckEvent) => Promise<Achievement | null>;
  unlockAchievement: (achievementId: string) => Promise<{ success: boolean; achievement: Achievement | null }>;
  getUserAchievements: () => Promise<UserAchievement[]>;
  getProgress: (achievementId: string) => AchievementProgress | null;
  isLoading: boolean;
  error: string | null;
}

export type AchievementCheckEvent =
  | { type: 'lesson_completed'; lessonId: string; perfect: boolean; skillId: string }
  | { type: 'streak_updated'; streak: number }
  | { type: 'league_changed'; leagueId: string; rank?: number }
  | { type: 'level_up'; level: number }
  | { type: 'lesson_time'; hour: number };

export function useAchievements(user: User | null): UseAchievementsReturn {
  const [achievements] = useState<Achievement[]>(achievementsData as Achievement[]);
  const [userAchievements, setUserAchievements] = useState<Set<string>>(new Set());
  const [achievementProgress, setAchievementProgress] = useState<Record<string, AchievementProgress>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addGems } = useGems(user);

  // Load user achievements
  useEffect(() => {
    if (user) {
      loadUserAchievements();
    } else {
      setIsLoading(false);
    }
  }, [user, calculateProgress]);

  const loadUserAchievements = async () => {
    if (!user) return;

    try {
      const { data, error: fetchError } = await supabase
        .from('achievements')
        .select('achievement_id')
        .eq('user_id', user.id);

      if (fetchError) throw fetchError;

      const unlocked = new Set(data?.map((a) => a.achievement_id) || []);
      setUserAchievements(unlocked);

      setIsLoading(false);
      // Calculate progress after loading achievements
      setTimeout(() => calculateProgress(), 100);
    } catch (err: any) {
      console.error('Error loading achievements:', err);
      setError(err.message);
      setIsLoading(false);
    }
  };

  const calculateProgress = useCallback(async () => {
    if (!user) return;

    const progress: Record<string, AchievementProgress> = {};

    // Get user stats once
    const [lessonsResult, perfectLessonsResult, userResult, leagueResult] = await Promise.all([
      supabase.from('lessons_completed').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      supabase
        .from('lessons_completed')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('perfect', true),
      supabase.from('users').select('streak_count, total_xp').eq('id', user.id).single(),
      supabase.from('league_members').select('league_id').eq('user_id', user.id).single(),
    ]);

    const lessonsCount = lessonsResult.data?.length || 0;
    const perfectCount = perfectLessonsResult.data?.length || 0;
    const streak = userResult.data?.streak_count || 0;
    const totalXP = userResult.data?.total_xp || 0;
    const level = Math.floor(totalXP / 100) + 1;
    const currentLeague = leagueResult.data?.league_id || 'bronze';

    for (const achievement of achievements) {
      const unlocked = userAchievements.has(achievement.id);
      let currentProgress = 0;
      let maxProgress = 1;

      if (unlocked) {
        progress[achievement.id] = {
          achievementId: achievement.id,
          progress: 1,
          maxProgress: 1,
          unlocked: true,
        };
        continue;
      }

      // Calculate progress based on condition type
      switch (achievement.condition.type) {
        case 'lessons_completed':
          currentProgress = lessonsCount;
          maxProgress = achievement.condition.value as number;
          break;
        case 'perfect_lessons':
          currentProgress = perfectCount;
          maxProgress = achievement.condition.value as number;
          break;
        case 'streak':
          currentProgress = streak;
          maxProgress = achievement.condition.value as number;
          break;
        case 'skill_completed':
          // Would need to check all lessons in skill are completed
          currentProgress = 0;
          maxProgress = 1;
          break;
        case 'league_rank':
          const targetLeague = achievement.condition.value as string;
          currentProgress = currentLeague === targetLeague ? 1 : 0;
          maxProgress = 1;
          break;
        case 'level':
          currentProgress = level;
          maxProgress = achievement.condition.value as number;
          break;
        default:
          currentProgress = 0;
          maxProgress = 1;
      }

      progress[achievement.id] = {
        achievementId: achievement.id,
        progress: currentProgress,
        maxProgress,
        unlocked: currentProgress >= maxProgress,
      };
    }

    setAchievementProgress(progress);
  }, [user, achievements, userAchievements]);

  const checkAchievements = useCallback(
    async (event: AchievementCheckEvent) => {
      if (!user) return;

      // Recalculate progress after event
      await calculateProgress();

      // Wait a bit for progress to update
      await new Promise((resolve) => setTimeout(resolve, 200));

      // Check each achievement
      for (const achievement of achievements) {
        if (userAchievements.has(achievement.id)) continue; // Already unlocked

        let shouldUnlock = false;

        switch (achievement.condition.type) {
          case 'lessons_completed':
            if (event.type === 'lesson_completed') {
              // Re-fetch to get updated count
              const { data } = await supabase
                .from('lessons_completed')
                .select('id', { count: 'exact', head: true })
                .eq('user_id', user.id);
              const count = data?.length || 0;
              shouldUnlock = count >= (achievement.condition.value as number);
            }
            break;
          case 'perfect_lessons':
            if (event.type === 'lesson_completed' && event.perfect) {
              const { data } = await supabase
                .from('lessons_completed')
                .select('id', { count: 'exact', head: true })
                .eq('user_id', user.id)
                .eq('perfect', true);
              const count = data?.length || 0;
              shouldUnlock = count >= (achievement.condition.value as number);
            }
            break;
          case 'streak':
            if (event.type === 'streak_updated') {
              shouldUnlock = event.streak >= (achievement.condition.value as number);
            }
            break;
          case 'skill_completed':
            if (event.type === 'lesson_completed') {
              const targetSkill = achievement.condition.value as string;
              // Check if all lessons in skill are completed
              // This is simplified - would need to check against skills.json
              shouldUnlock = false; // Placeholder
            }
            break;
          case 'league_rank':
            if (event.type === 'league_changed') {
              const targetLeague = achievement.condition.value as string;
              shouldUnlock = event.leagueId === targetLeague;
            }
            break;
          case 'level':
            if (event.type === 'level_up') {
              shouldUnlock = event.level >= (achievement.condition.value as number);
            }
            break;
        }

        if (shouldUnlock) {
          const result = await unlockAchievement(achievement.id);
          if (result.success && result.achievement) {
            // Achievement unlocked - return it so caller can show modal
            return result.achievement;
          }
        }
      }

      return null;
    },
    [user, achievements, userAchievements, calculateProgress, unlockAchievement]
  );

  const unlockAchievement = useCallback(
    async (achievementId: string): Promise<{ success: boolean; achievement: Achievement | null }> => {
      if (!user) {
        return { success: false, achievement: null };
      }

      // Check if already unlocked
      if (userAchievements.has(achievementId)) {
        return { success: false, achievement: null };
      }

      const achievement = achievements.find((a) => a.id === achievementId);
      if (!achievement) {
        return { success: false, achievement: null };
      }

      try {
        // Save to database
        const { error: insertError } = await supabase.from('achievements').insert({
          user_id: user.id,
          achievement_id: achievementId,
        });

        if (insertError) throw insertError;

        // Update local state
        setUserAchievements((prev) => new Set([...prev, achievementId]));

        // Award gems
        await addGems(achievement.gemReward, 'achievement', {
          achievementType: achievementId,
        });

        return { success: true, achievement };
      } catch (err: any) {
        console.error('Error unlocking achievement:', err);
        return { success: false, achievement: null };
      }
    },
    [user, achievements, userAchievements, addGems]
  );

  const getUserAchievements = useCallback(async (): Promise<UserAchievement[]> => {
    if (!user) return [];

    try {
      const { data, error: fetchError } = await supabase
        .from('achievements')
        .select('*')
        .eq('user_id', user.id)
        .order('unlocked_at', { ascending: false });

      if (fetchError) throw fetchError;
      return (data as UserAchievement[]) || [];
    } catch (err: any) {
      console.error('Error getting user achievements:', err);
      return [];
    }
  }, [user]);

  const getProgress = useCallback(
    (achievementId: string): AchievementProgress | null => {
      return achievementProgress[achievementId] || null;
    },
    [achievementProgress]
  );

  return {
    achievements,
    userAchievements,
    achievementProgress,
    checkAchievements,
    unlockAchievement,
    getUserAchievements,
    getProgress,
    isLoading,
    error,
  };
}


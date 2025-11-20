import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import challengesData from '../data/challenges.json';
import { useXP } from './useXP';
import type { User } from '../types/database';

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'complete_lessons' | 'earn_xp' | 'perfect_streak' | 'perfect_lessons' | 'specific_topic';
  target: number;
  xpReward: number;
  icon: string;
  topic?: string;
}

export interface ChallengeProgress {
  challenge: Challenge;
  progress: number;
  completed: boolean;
  completedAt?: string;
  streakDays: number;
}

interface UseDailyChallengeReturn {
  todaysChallenge: ChallengeProgress | null;
  getTodaysChallenge: () => Promise<ChallengeProgress | null>;
  trackChallengeProgress: (event: ChallengeEvent) => Promise<{ updated: boolean; completed: boolean }>;
  completeDailyChallenge: () => Promise<{ success: boolean; streakDays: number }>;
  hasChallengeBeenCompleted: () => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
}

export type ChallengeEvent =
  | { type: 'lesson_completed'; perfect: boolean; skillId?: string; xpEarned: number }
  | { type: 'question_correct' }
  | { type: 'xp_earned'; amount: number };

export function useDailyChallenge(user: User | null): UseDailyChallengeReturn {
  const [todaysChallenge, setTodaysChallenge] = useState<ChallengeProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addXP } = useXP(user);

  // Get today's date in local timezone (YYYY-MM-DD)
  const getTodayDate = (): string => {
    const now = new Date();
    return now.toISOString().split('T')[0];
  };

  // Get a random challenge or rotate through list
  const getRandomChallenge = (): Challenge => {
    const today = new Date();
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
    const index = dayOfYear % challengesData.length;
    return challengesData[index] as Challenge;
  };

  const getTodaysChallenge = useCallback(async (): Promise<ChallengeProgress | null> => {
    if (!user) return null;

    try {
      setIsLoading(true);

      // Get user stats to check challenge completion
      const { data: userStats } = await supabase
        .from('user_stats')
        .select('daily_challenge_completed, daily_challenge_id, daily_challenge_progress, daily_challenge_streak')
        .eq('user_id', user.id)
        .single();

      const today = getTodayDate();
      const challengeCompleted = userStats?.daily_challenge_completed === today;
      const challengeId = userStats?.daily_challenge_id;
      const progress = userStats?.daily_challenge_progress || 0;
      const streakDays = userStats?.daily_challenge_streak || 0;

      // If challenge already completed today or challenge ID exists and matches today
      let challenge: Challenge;
      if (challengeCompleted) {
        // Challenge already completed, but we still want to show it
        challenge = challengesData.find((c) => c.id === challengeId) as Challenge || getRandomChallenge();
      } else if (challengeId) {
        // Challenge in progress
        challenge = challengesData.find((c) => c.id === challengeId) as Challenge || getRandomChallenge();
      } else {
        // New challenge for today
        challenge = getRandomChallenge();
        
        // Save challenge ID for today
        await supabase
          .from('user_stats')
          .upsert({
            user_id: user.id,
            daily_challenge_id: challenge.id,
            daily_challenge_progress: 0,
          }, {
            onConflict: 'user_id'
          });
      }

      const challengeProgress: ChallengeProgress = {
        challenge,
        progress: challengeCompleted ? challenge.target : progress,
        completed: challengeCompleted,
        streakDays,
      };

      setTodaysChallenge(challengeProgress);
      setIsLoading(false);
      return challengeProgress;
    } catch (err: any) {
      console.error('Error getting daily challenge:', err);
      setError(err.message);
      setIsLoading(false);
      return null;
    }
  }, [user]);

  const trackChallengeProgress = useCallback(
    async (event: ChallengeEvent): Promise<{ updated: boolean; completed: boolean }> => {
      if (!user || !todaysChallenge || todaysChallenge.completed) {
        return { updated: false, completed: false };
      }

      try {
        let newProgress = todaysChallenge.progress;
        let shouldUpdate = false;

        switch (todaysChallenge.challenge.type) {
          case 'complete_lessons':
            if (event.type === 'lesson_completed') {
              newProgress += 1;
              shouldUpdate = true;
            }
            break;
          case 'earn_xp':
            if (event.type === 'xp_earned') {
              newProgress += event.amount;
              shouldUpdate = true;
            }
            break;
          case 'perfect_streak':
            if (event.type === 'question_correct') {
              newProgress += 1;
              shouldUpdate = true;
            } else if (event.type === 'lesson_completed' && !event.perfect) {
              // Reset streak on wrong answer
              newProgress = 0;
              shouldUpdate = true;
            }
            break;
          case 'perfect_lessons':
            if (event.type === 'lesson_completed' && event.perfect) {
              newProgress += 1;
              shouldUpdate = true;
            }
            break;
          case 'specific_topic':
            if (event.type === 'lesson_completed' && event.perfect && event.skillId === todaysChallenge.challenge.topic) {
              newProgress += 1;
              shouldUpdate = true;
            }
            break;
        }

        if (shouldUpdate) {
          const completed = newProgress >= todaysChallenge.challenge.target;
          
          // Update progress in database
          await supabase
            .from('user_stats')
            .update({
              daily_challenge_progress: Math.min(newProgress, todaysChallenge.challenge.target),
            })
            .eq('user_id', user.id);

          // Update local state
          setTodaysChallenge({
            ...todaysChallenge,
            progress: Math.min(newProgress, todaysChallenge.challenge.target),
            completed,
          });

          // If completed, mark as done
          if (completed) {
            await completeDailyChallenge();
          }

          return { updated: true, completed };
        }

        return { updated: false, completed: false };
      } catch (err: any) {
        console.error('Error tracking challenge progress:', err);
        return { updated: false, completed: false };
      }
    },
    [user, todaysChallenge]
  );

  const completeDailyChallenge = useCallback(async (): Promise<{ success: boolean; streakDays: number }> => {
    if (!user || !todaysChallenge) {
      return { success: false, streakDays: 0 };
    }

    try {
      const today = getTodayDate();
      
      // Get current streak
      const { data: userStats } = await supabase
        .from('user_stats')
        .select('daily_challenge_completed, daily_challenge_streak')
        .eq('user_id', user.id)
        .single();

      const lastCompleted = userStats?.daily_challenge_completed;
      const currentStreak = userStats?.daily_challenge_streak || 0;
      
      // Check if completed yesterday (for streak)
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      let newStreak = 1;
      if (lastCompleted === yesterdayStr) {
        // Continue streak
        newStreak = currentStreak + 1;
      } else if (lastCompleted === today) {
        // Already completed today
        newStreak = currentStreak;
      } else {
        // New streak
        newStreak = 1;
      }

      // Award XP
      await addXP(todaysChallenge.challenge.xpReward, 'daily_challenge');

      // Mark as completed
      await supabase
        .from('user_stats')
        .update({
          daily_challenge_completed: today,
          daily_challenge_streak: newStreak,
          daily_challenge_progress: todaysChallenge.challenge.target,
        })
        .eq('user_id', user.id);

      setTodaysChallenge({
        ...todaysChallenge,
        completed: true,
        completedAt: new Date().toISOString(),
        streakDays: newStreak,
      });

      return { success: true, streakDays: newStreak };
    } catch (err: any) {
      console.error('Error completing daily challenge:', err);
      return { success: false, streakDays: 0 };
    }
  }, [user, todaysChallenge, addXP]);

  const hasChallengeBeenCompleted = useCallback(async (): Promise<boolean> => {
    if (!user) return false;

    try {
      const { data } = await supabase
        .from('user_stats')
        .select('daily_challenge_completed')
        .eq('user_id', user.id)
        .single();

      const today = getTodayDate();
      return data?.daily_challenge_completed === today;
    } catch (err: any) {
      console.error('Error checking challenge completion:', err);
      return false;
    }
  }, [user]);

  // Load challenge on mount
  useEffect(() => {
    if (user) {
      getTodaysChallenge();
    }
  }, [user, getTodaysChallenge]);

  return {
    todaysChallenge,
    getTodaysChallenge,
    trackChallengeProgress,
    completeDailyChallenge,
    hasChallengeBeenCompleted,
    isLoading,
    error,
  };
}


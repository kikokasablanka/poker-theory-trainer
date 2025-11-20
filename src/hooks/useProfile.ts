import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '../types/database';

export interface UserStats {
  totalLessons: number;
  perfectLessons: number;
  accuracy: number;
  longestStreak: number;
  studyTime: number; // in hours
  favoriteTopic: string;
  leagueRank: number;
  leagueName: string;
  totalXP: number;
  achievementsEarned: number;
  totalAchievements: number;
}

export interface UserProfile {
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  leagueId: string;
  createdAt: string;
}

interface UseProfileReturn {
  profile: UserProfile | null;
  stats: UserStats | null;
  getUserProfile: () => Promise<UserProfile | null>;
  updateProfile: (data: Partial<UserProfile>) => Promise<{ success: boolean }>;
  getStats: () => Promise<UserStats | null>;
  exportData: () => Promise<string>; // Returns JSON string
  isLoading: boolean;
  error: string | null;
}

export function useProfile(user: User | null): UseProfileReturn {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getUserProfile = useCallback(async (): Promise<UserProfile | null> => {
    if (!user) return null;

    try {
      setIsLoading(true);
      const { data, error: fetchError } = await supabase
        .from('users')
        .select('username, email, created_at, current_league')
        .eq('id', user.id)
        .single();

      if (fetchError) throw fetchError;

      const profileData: UserProfile = {
        username: data.username,
        email: data.email,
        leagueId: data.current_league || 'bronze',
        createdAt: data.created_at,
      };

      setProfile(profileData);
      setIsLoading(false);
      return profileData;
    } catch (err: any) {
      console.error('Error getting profile:', err);
      setError(err.message);
      setIsLoading(false);
      return null;
    }
  }, [user]);

  const updateProfile = useCallback(
    async (data: Partial<UserProfile>): Promise<{ success: boolean }> => {
      if (!user) return { success: false };

      try {
        setIsLoading(true);
        const updateData: any = {};

        if (data.username) updateData.username = data.username;
        if (data.bio !== undefined) updateData.bio = data.bio;
        if (data.avatar) updateData.avatar = data.avatar;

        const { error: updateError } = await supabase
          .from('users')
          .update(updateData)
          .eq('id', user.id);

        if (updateError) throw updateError;

        await getUserProfile();
        setIsLoading(false);
        return { success: true };
      } catch (err: any) {
        console.error('Error updating profile:', err);
        setError(err.message);
        setIsLoading(false);
        return { success: false };
      }
    },
    [user, getUserProfile]
  );

  const getStats = useCallback(async (): Promise<UserStats | null> => {
    if (!user) return null;

    try {
      setIsLoading(true);

      // Get lessons data
      const [lessonsResult, perfectResult, leagueResult, userResult, achievementsResult] =
        await Promise.all([
          supabase
            .from('lessons_completed')
            .select('lesson_id, score, perfect, created_at')
            .eq('user_id', user.id),
          supabase
            .from('lessons_completed')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', user.id)
            .eq('perfect', true),
          supabase
            .from('league_members')
            .select('league_id, weekly_xp')
            .eq('user_id', user.id)
            .single(),
          supabase.from('users').select('streak_count, total_xp, longest_streak').eq('id', user.id).single(),
          supabase
            .from('achievements')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', user.id),
        ]);

      const lessons = lessonsResult.data || [];
      const perfectCount = perfectResult.data?.length || 0;
      const totalLessons = lessons.length;
      const accuracy =
        totalLessons > 0
          ? Math.round(
              (lessons.reduce((sum, l) => sum + (l.score || 0), 0) / totalLessons) * 100
            ) / 100
          : 0;

      const league = leagueResult.data?.league_id || 'bronze';
      const totalXP = userResult.data?.total_xp || 0;
      const longestStreak = userResult.data?.longest_streak || userResult.data?.streak_count || 0;
      const achievementsEarned = achievementsResult.data?.length || 0;

      // Calculate study time (estimate: 5 minutes per lesson)
      const studyTime = Math.round((totalLessons * 5) / 60 * 10) / 10;

      // Get favorite topic (most completed skill)
      const skillCounts: Record<string, number> = {};
      lessons.forEach((lesson) => {
        // Would need to join with lessons table to get skillId
        // For now, using a placeholder
      });
      const favoriteTopic = 'Pot Odds'; // Placeholder

      // Get league rank
      const { data: leagueMembers } = await supabase
        .from('league_members')
        .select('user_id, weekly_xp')
        .eq('league_id', league)
        .order('weekly_xp', { ascending: false });

      const rank = leagueMembers?.findIndex((m) => m.user_id === user.id) + 1 || 0;

      const statsData: UserStats = {
        totalLessons,
        perfectLessons: perfectCount,
        accuracy: Math.round(accuracy * 100),
        longestStreak,
        studyTime,
        favoriteTopic,
        leagueRank: rank,
        leagueName: league,
        totalXP,
        achievementsEarned,
        totalAchievements: 16, // From achievements.json
      };

      setStats(statsData);
      setIsLoading(false);
      return statsData;
    } catch (err: any) {
      console.error('Error getting stats:', err);
      setError(err.message);
      setIsLoading(false);
      return null;
    }
  }, [user]);

  const exportData = useCallback(async (): Promise<string> => {
    if (!user) return '';

    try {
      const profileData = await getUserProfile();
      const statsData = await getStats();

      const exportData = {
        profile: profileData,
        stats: statsData,
        exportedAt: new Date().toISOString(),
      };

      return JSON.stringify(exportData, null, 2);
    } catch (err: any) {
      console.error('Error exporting data:', err);
      return '';
    }
  }, [user, getUserProfile, getStats]);

  return {
    profile,
    stats,
    getUserProfile,
    updateProfile,
    getStats,
    exportData,
    isLoading,
    error,
  };
}

